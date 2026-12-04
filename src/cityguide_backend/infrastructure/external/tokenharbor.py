from __future__ import annotations

import json
from typing import Any

import httpx

from cityguide_backend.core.config import Settings
from cityguide_backend.core.exceptions import ExternalServiceError, ValidationAppError
from cityguide_backend.infrastructure.external.structured_ai import StructuredAIClient


class TokenHarborAIClient(StructuredAIClient):
    """Use TokenHarbor's OpenAI-compatible chat endpoint with QalaMap prompts."""

    def __init__(self, settings: Settings, http_client: httpx.AsyncClient) -> None:
        super().__init__(settings)
        self._http_client = http_client

    async def _generate_json(self, prompt: str, *, operation: str) -> dict[str, Any]:
        endpoint = f"{self._settings.tokenharbor_base_url.rstrip('/')}/chat/completions"
        request_body = {
            "model": self._settings.tokenharbor_model,
            "messages": [
                {
                    "role": "system",
                    "content": "Return one valid JSON object with no Markdown or surrounding text.",
                },
                {"role": "user", "content": prompt},
            ],
            "temperature": 0.1,
            "max_tokens": 2048,
        }

        try:
            response = await self._http_client.post(
                endpoint,
                headers={"Authorization": f"Bearer {self._settings.tokenharbor_api_key}"},
                json=request_body,
                timeout=60.0,
            )
            response.raise_for_status()
            response_data = response.json()
        except httpx.HTTPStatusError as exc:
            raise ExternalServiceError(
                f"TokenHarbor {operation} request failed with HTTP {exc.response.status_code}"
            ) from exc
        except (httpx.RequestError, ValueError) as exc:
            raise ExternalServiceError(f"TokenHarbor {operation} request failed") from exc

        choices = response_data.get("choices")
        if not isinstance(choices, list) or not choices:
            raise ExternalServiceError("TokenHarbor returned no completion choices")

        message = choices[0].get("message") if isinstance(choices[0], dict) else None
        content = message.get("content") if isinstance(message, dict) else None
        if isinstance(content, list):
            raw_text = "".join(
                part.get("text", "") for part in content if isinstance(part, dict)
            ).strip()
        else:
            raw_text = content.strip() if isinstance(content, str) else ""

        if not raw_text:
            raise ExternalServiceError("TokenHarbor returned an empty response")

        try:
            parsed = json.loads(raw_text)
        except json.JSONDecodeError:
            parsed = self._repair_json(raw_text)

        if not isinstance(parsed, dict):
            raise ValidationAppError("TokenHarbor returned invalid JSON")
        return parsed
