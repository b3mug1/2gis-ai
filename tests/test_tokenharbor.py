from __future__ import annotations

import json

import httpx
import pytest

from cityguide_backend.core.config import Settings
from cityguide_backend.infrastructure.external.tokenharbor import TokenHarborAIClient


@pytest.mark.asyncio
async def test_tokenharbor_client_uses_openai_compatible_chat_api() -> None:
    observed: dict[str, object] = {}

    async def respond(request: httpx.Request) -> httpx.Response:
        observed["url"] = str(request.url)
        observed["authorization"] = request.headers.get("Authorization")
        observed["body"] = json.loads(request.content)
        return httpx.Response(
            200,
            json={"choices": [{"message": {"content": '{"query":"кофейня"}'}}]},
        )

    settings = Settings.model_construct(
        tokenharbor_api_key="test-token",
        tokenharbor_base_url="https://tokenharbor.ai/v1",
        tokenharbor_model="deepseek-v4.1-flash:free",
    )
    http_client = httpx.AsyncClient(transport=httpx.MockTransport(respond))
    try:
        intent = await TokenHarborAIClient(settings, http_client).extract_intent(
            "Найди кофейню", locale="ru"
        )
    finally:
        await http_client.aclose()

    assert observed["url"] == "https://tokenharbor.ai/v1/chat/completions"
    assert observed["authorization"] == "Bearer test-token"
    assert observed["body"]["model"] == "deepseek-v4.1-flash:free"
    assert intent.query == "кофейня"
