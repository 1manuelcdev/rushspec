import secrets
from datetime import UTC, datetime
from typing import Annotated

from fastapi import APIRouter, Cookie, Depends, Header, HTTPException, Response, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.session import get_session
from app.modules.auth.cookies import (
    CSRF_HEADER,
    clear_auth_cookies,
    require_csrf,
    set_auth_cookies,
)
from app.modules.auth.dependencies import current_user
from app.modules.auth.models import AuthSession
from app.modules.auth.schemas import CurrentUser, LoginRequest
from app.modules.auth.service import (
    authenticate,
    create_session,
    hash_token,
    revoke_access_session,
    rotate_refresh_token,
)
from app.modules.users.models import User

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/login", response_model=CurrentUser)
def login(
    payload: LoginRequest,
    response: Response,
    session: Annotated[Session, Depends(get_session)],
) -> CurrentUser:
    user = authenticate(session, str(payload.email), payload.password)
    if user is None:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "E-mail ou senha inválidos.")
    access, refresh, csrf, expires_at = create_session(session, user)
    session.commit()
    set_auth_cookies(response, access, refresh, csrf, expires_at)
    return CurrentUser(email=user.email)


@router.get("/me", response_model=CurrentUser)
def me(user: Annotated[User, Depends(current_user)]) -> CurrentUser:
    return CurrentUser(email=user.email)


@router.post("/refresh", response_model=CurrentUser)
def refresh(
    response: Response,
    session: Annotated[Session, Depends(get_session)],
    refresh_token: Annotated[str | None, Cookie(alias="rushspec_refresh")] = None,
    csrf_cookie: Annotated[str | None, Cookie(alias="rushspec_csrf")] = None,
    csrf_header: Annotated[str | None, Header(alias=CSRF_HEADER)] = None,
) -> CurrentUser:
    if (
        refresh_token is None
        or csrf_cookie is None
        or csrf_header is None
        or not secrets.compare_digest(csrf_cookie, csrf_header)
    ):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Verificação CSRF inválida.")

    auth_session = session.scalar(
        select(AuthSession)
        .where(
            AuthSession.refresh_token_hash == hash_token(refresh_token),
            AuthSession.expires_at > datetime.now(UTC),
        )
        .with_for_update()
    )
    if auth_session is None or not secrets.compare_digest(
        auth_session.csrf_token_hash, hash_token(csrf_cookie)
    ):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Sessão expirada.")

    user = session.get(User, auth_session.user_id)
    if user is None:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Sessão expirada.")
    tokens = rotate_refresh_token(session, refresh_token)
    if tokens is None:
        session.rollback()
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Sessão expirada.")

    access, new_refresh, new_csrf = tokens
    expires_at = auth_session.expires_at
    session.commit()
    set_auth_cookies(response, access, new_refresh, new_csrf, expires_at)
    return CurrentUser(email=user.email)


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
def logout(
    response: Response,
    session: Annotated[Session, Depends(get_session)],
    access_token: Annotated[str | None, Cookie(alias="rushspec_access")] = None,
    refresh_token: Annotated[str | None, Cookie(alias="rushspec_refresh")] = None,
    csrf_cookie: Annotated[str | None, Cookie(alias="rushspec_csrf")] = None,
    csrf_header: Annotated[str | None, Header(alias=CSRF_HEADER)] = None,
) -> Response:
    require_csrf(session, access_token, csrf_cookie, csrf_header)
    revoke_access_session(session, access_token, refresh_token)
    session.commit()
    clear_auth_cookies(response)
    response.status_code = status.HTTP_204_NO_CONTENT
    return response
