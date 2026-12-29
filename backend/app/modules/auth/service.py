import hashlib
import secrets
from datetime import UTC, datetime, timedelta

from pwdlib import PasswordHash
from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.modules.auth.models import AuthSession
from app.modules.users.models import User

password_hasher = PasswordHash.recommended()
ACCESS_TOKEN_TTL = timedelta(minutes=15)
SESSION_TTL = timedelta(days=7)
DUMMY_PASSWORD_HASH = password_hasher.hash(secrets.token_urlsafe(32))


def hash_token(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def make_token() -> str:
    return secrets.token_urlsafe(48)


def authenticate(session: Session, email: str, password: str) -> User | None:
    user = session.scalar(select(User).where(User.email == email.strip().lower()))
    password_hash = user.password_hash if user else DUMMY_PASSWORD_HASH
    valid = password_hasher.verify(password, password_hash)
    return user if user and valid else None


def create_session(
    session: Session, user: User
) -> tuple[str, str, str, datetime]:
    access_token = make_token()
    refresh_token = make_token()
    csrf_token = make_token()
    expires_at = datetime.now(UTC) + SESSION_TTL
    access_expires_at = datetime.now(UTC) + ACCESS_TOKEN_TTL
    session.add(
        AuthSession(
            user_id=user.id,
            refresh_token_hash=hash_token(refresh_token),
            access_token_hash=hash_token(access_token),
            csrf_token_hash=hash_token(csrf_token),
            expires_at=expires_at,
            access_expires_at=access_expires_at,
        )
    )
    return access_token, refresh_token, csrf_token, expires_at


def rotate_refresh_token(
    session: Session, token: str
) -> tuple[str, str, str] | None:
    old_hash = hash_token(token)
    auth_session = session.scalar(
        select(AuthSession)
        .where(
            AuthSession.refresh_token_hash == old_hash,
            AuthSession.expires_at > datetime.now(UTC),
        )
        .with_for_update()
    )
    if auth_session is None:
        return None

    new_refresh_token = make_token()
    access_token = make_token()
    csrf_token = make_token()
    auth_session.refresh_token_hash = hash_token(new_refresh_token)
    auth_session.access_token_hash = hash_token(access_token)
    auth_session.csrf_token_hash = hash_token(csrf_token)
    auth_session.access_expires_at = datetime.now(UTC) + ACCESS_TOKEN_TTL
    return access_token, new_refresh_token, csrf_token


def user_for_access_token(session: Session, token: str | None) -> User | None:
    if token is None or len(token) > 128:
        return None

    auth_session = session.scalar(
        select(AuthSession).where(
            AuthSession.access_token_hash == hash_token(token),
            AuthSession.expires_at > datetime.now(UTC),
            AuthSession.access_expires_at > datetime.now(UTC),
        )
    )
    if auth_session is None:
        return None
    return session.get(User, auth_session.user_id)


def revoke_access_session(
    session: Session, access_token: str | None, refresh_token: str | None
) -> bool:
    candidates = [token for token in (access_token, refresh_token) if token]
    if not candidates:
        return False

    token_hashes = [hash_token(token) for token in candidates]
    auth_session = session.scalar(
        select(AuthSession).where(
            (AuthSession.access_token_hash.in_(token_hashes))
            | (AuthSession.refresh_token_hash.in_(token_hashes))
        )
    )
    if auth_session is None:
        return False
    session.delete(auth_session)
    return True


def revoke_user_sessions(session: Session, user: User) -> None:
    session.execute(delete(AuthSession).where(AuthSession.user_id == user.id))


def set_password(session: Session, user: User, password: str) -> None:
    user.password_hash = password_hasher.hash(password)
    revoke_user_sessions(session, user)


def verify_csrf(session: Session, access_token: str | None, csrf_token: str | None) -> bool:
    if not access_token or not csrf_token:
        return False
    csrf_hash = session.scalar(
        select(AuthSession.csrf_token_hash).where(
            AuthSession.access_token_hash == hash_token(access_token),
            AuthSession.expires_at > datetime.now(UTC),
            AuthSession.access_expires_at > datetime.now(UTC),
        )
    )
    return csrf_hash is not None and secrets.compare_digest(
        csrf_hash, hash_token(csrf_token)
    )
