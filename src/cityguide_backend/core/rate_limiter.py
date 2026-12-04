from __future__ import annotations

import ipaddress

from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import JSONResponse

from cityguide_backend.core.config import Settings
from cityguide_backend.core.exceptions import RateLimitError
from cityguide_backend.infrastructure.cache.redis import RedisCache

_AUTH_PATHS = {"/auth/login", "/auth/register", "/auth/refresh"}
_AUTH_RATE_LIMIT = 10
_TRUSTED_PROXY_NETWORKS = tuple(
    ipaddress.ip_network(cidr)
    for cidr in (
        "10.0.0.0/8",
        "172.16.0.0/12",
        "192.168.0.0/16",
        "127.0.0.0/8",
        "::1/128",
        "fc00::/7",
    )
)


def _is_trusted_proxy(ip_str: str | None) -> bool:
    if not ip_str:
        return False
    try:
        addr = ipaddress.ip_address(ip_str)
        return any(
            addr.version == network.version and addr in network
            for network in _TRUSTED_PROXY_NETWORKS
        )
    except ValueError:
        return False


def _resolve_client_ip(request: Request) -> str:
    peer_ip = request.client.host if request.client else None
    if _is_trusted_proxy(peer_ip):
        forwarded_for = request.headers.get("x-forwarded-for")
        if forwarded_for:
            # Take the rightmost IP added by our trusted reverse proxy (Caddy/Nginx)
            # to prevent client-side X-Forwarded-For spoofing.
            parts = [p.strip() for p in forwarded_for.split(",") if p.strip()]
            if parts:
                return parts[-1]
    return peer_ip or "anonymous"


class RateLimitMiddleware(BaseHTTPMiddleware):
    def __init__(self, app, cache: RedisCache, settings: Settings) -> None:
        super().__init__(app)
        self._cache = cache
        self._settings = settings

    async def dispatch(self, request: Request, call_next):
        scope = request.url.path
        if scope in {"/health", "/docs", "/openapi.json"}:
            return await call_next(request)
        client_ip = _resolve_client_ip(request)
        key = f"rate:{client_ip}:{scope}"
        current = await self._cache.incr_window(key, self._settings.rate_limit_window_seconds)
        limit = (
            min(self._settings.rate_limit_requests, _AUTH_RATE_LIMIT)
            if scope in _AUTH_PATHS or scope.startswith("/auth/oauth")
            else self._settings.rate_limit_requests
        )
        if current > limit:
            return JSONResponse(
                status_code=RateLimitError.status_code,
                content={"error": RateLimitError.error_code, "message": "Too many requests"},
            )
        return await call_next(request)
