import os
import secrets
from datetime import datetime, timezone

from fastapi import HTTPException, Response, status
from sqlalchemy.orm import Session

from app.modules.auth.service import ACCESS_TOKEN_TTL, verify_csrf

COOKIE_SECURE = os.getenv("COOKIE_SECURE", "false").lower() == "true"
COOKIE_SAMESITE = os.getenv("COOKIE_SAMESITE", "lax").lower()
CSRF_HEADER = "X-CSRF-Token"


def set_auth_cookies(
    response: Response,
    access_token: str,
    refresh_token: str,
    csrf_token: str,
    expires_at: datetime,
) -> None:
    response.set_cookie(
        "rushspec_access", access_token,
        max_age=int(ACCESS_TOKEN_TTL.total_seconds()),
        httponly=True, secure=COOKIE_SECURE, samesite=COOKIE_SAMESITE, path="/",
    )
    response.set_cookie(
        "rushspec_refresh", refresh_token, expires=expires_at.astimezone(timezone.utc),
        httponly=True, secure=COOKIE_SECURE, samesite=COOKIE_SAMESITE,
        path="/api/auth",
    )
    response.set_cookie(
        "rushspec_csrf", csrf_token, expires=expires_at.astimezone(timezone.utc),
        httponly=False, secure=COOKIE_SECURE, samesite=COOKIE_SAMESITE, path="/",
    )
    response.headers["Cache-Control"] = "no-store"


def clear_auth_cookies(response: Response) -> None:
    for name, path, httponly in (
        ("rushspec_access", "/", True),
        ("rushspec_refresh", "/api/auth", True),
        ("rushspec_csrf", "/", False),
    ):
        response.delete_cookie(
            name, path=path, httponly=httponly,
            secure=COOKIE_SECURE, samesite=COOKIE_SAMESITE,
        )


def require_csrf(
    session: Session,
    access_token: str | None,
    csrf_cookie: str | None,
    csrf_header: str | None,
) -> None:
    if (
        csrf_cookie is None
        or csrf_header is None
        or not secrets.compare_digest(csrf_cookie.encode(), csrf_header.encode())
        or not verify_csrf(session, access_token, csrf_cookie)
    ):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Verificação CSRF inválida.")
