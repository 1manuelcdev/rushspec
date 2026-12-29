from typing import Annotated

from fastapi import Cookie, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.session import get_session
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
