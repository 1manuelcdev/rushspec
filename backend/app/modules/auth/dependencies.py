from typing import Annotated

from fastapi import Cookie, Depends, Header, HTTPException, status
from sqlalchemy.orm import Session

from app.db.session import get_session
from app.modules.auth.cookies import CSRF_HEADER, require_csrf
from app.modules.auth.service import user_for_access_token
from app.modules.users.models import User


def current_user(
    session: Annotated[Session, Depends(get_session)],
    access_token: Annotated[str | None, Cookie(alias="rushspec_access")] = None,
) -> User:
    user = user_for_access_token(session, access_token)
    if user is None:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Autenticação necessária.")
    return user


def require_write_user(
    user: Annotated[User, Depends(current_user)],
    session: Annotated[Session, Depends(get_session)],
    access_token: Annotated[str | None, Cookie(alias="rushspec_access")] = None,
    csrf_cookie: Annotated[str | None, Cookie(alias="rushspec_csrf")] = None,
    csrf_header: Annotated[str | None, Header(alias=CSRF_HEADER)] = None,
) -> User:
    require_csrf(session, access_token, csrf_cookie, csrf_header)
    return user


DbSession = Annotated[Session, Depends(get_session)]
ReadUser = Annotated[User, Depends(current_user)]
WriteUser = Annotated[User, Depends(require_write_user)]
