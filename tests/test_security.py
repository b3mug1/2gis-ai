from __future__ import annotations

from datetime import timedelta
from types import SimpleNamespace

import pytest
from pydantic import ValidationError

from cityguide_backend.application.schemas import (
    ComparePlacesRequest,
    FavoriteCreateRequest,
    PlaceRecommendationSchema,
)
from cityguide_backend.application.services.oauth_provider import OAuthProviderService
from cityguide_backend.core.config import Settings
from cityguide_backend.core.exceptions import AuthenticationError
from cityguide_backend.core.rate_limiter import _resolve_client_ip
from cityguide_backend.core.security import (
    create_access_token,
    decode_jwt,
    hash_password,
    verify_password,
)


def test_password_hash_roundtrip() -> None:
    password_hash = hash_password("StrongPass123")
    assert verify_password("StrongPass123", password_hash)


def test_jwt_encode_decode() -> None:
    token = create_access_token(
        subject="123",
        secret_key="secret",
        expires_delta=timedelta(minutes=5),
        extra_claims={"role": "user"},
    )
    payload = decode_jwt(token, "secret")
    assert payload["sub"] == "123"
    assert payload["role"] == "user"


def test_rate_limiter_ignores_spoofed_xff_from_public_peer() -> None:
    req = SimpleNamespace(
        client=SimpleNamespace(host="198.51.100.42"),
        headers={"x-forwarded-for": "1.2.3.4"},
    )
    assert _resolve_client_ip(req) == "198.51.100.42"


def test_rate_limiter_uses_rightmost_xff_from_trusted_proxy() -> None:
    req = SimpleNamespace(
        client=SimpleNamespace(host="172.18.0.5"),
        headers={"x-forwarded-for": "1.2.3.4, 203.0.113.9"},
    )
    assert _resolve_client_ip(req) == "203.0.113.9"


def test_oauth_redirect_uri_validation() -> None:
    settings = Settings(frontend_origins="https://maps.b3mug1.dev,http://localhost:7000")
    svc = OAuthProviderService(settings)
    assert (
        svc.validate_redirect_uri("https://maps.b3mug1.dev/callback/google")
        == "https://maps.b3mug1.dev/callback/google"
    )
    with pytest.raises(AuthenticationError):
        svc.validate_redirect_uri("https://evil.example/callback/google")
    with pytest.raises(AuthenticationError):
        svc.validate_redirect_uri("https://maps.b3mug1.dev/steal-token")


def test_compare_places_rejects_excessive_items() -> None:
    item = PlaceRecommendationSchema(
        place_id="1",
        name="Test",
        rating=4.5,
        walking_time=5,
        pros=[],
        cons=[],
        reason="ok",
        confidence=0.9,
        score=0.9,
    )
    with pytest.raises(ValidationError):
        ComparePlacesRequest(places=[item] * 7)


def test_url_scheme_validation_blocks_javascript_urls() -> None:
    with pytest.raises(ValidationError):
        FavoriteCreateRequest(
            place_id="1",
            place_name="Bad",
            payload={"url": "javascript:alert(1)"},
        )
    with pytest.raises(ValidationError):
        PlaceRecommendationSchema(
            place_id="1",
            name="Bad",
            rating=4.0,
            walking_time=5,
            pros=[],
            cons=[],
            reason="ok",
            confidence=0.8,
            score=0.8,
            url="javascript:alert(1)",
        )
    ok = FavoriteCreateRequest(
        place_id="1",
        place_name="Good",
        payload={"url": "https://2gis.kz/astana/firm/123"},
    )
    assert ok.payload["url"] == "https://2gis.kz/astana/firm/123"
