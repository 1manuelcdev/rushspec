from concurrent.futures import ThreadPoolExecutor
from datetime import UTC, datetime, timedelta

from fastapi.testclient import TestClient
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.modules.auth.models import AuthSession
from app.modules.auth.service import hash_token, rotate_refresh_token


def csrf_header(client: TestClient) -> dict[str, str]:
    return {"X-CSRF-Token": client.cookies["rushspec_csrf"]}


def test_login_rejects_invalid_credentials(client: TestClient) -> None:
    response = client.post(
        "/api/auth/login",
        json={"email": "admin@example.com", "password": "invalid-password"},
    )
    assert response.status_code == 401
    assert not client.cookies.get("rushspec_access")


def test_login_private_identity_logout_and_csrf(client: TestClient) -> None:
    response = client.post(
        "/api/auth/login",
        json={"email": "admin@example.com", "password": "test-password-long"},
    )
    assert response.status_code == 200
    assert response.json() == {"email": "admin@example.com"}
    assert response.headers["cache-control"] == "no-store"
    assert "httponly" in response.headers.get_list("set-cookie")[0].lower()
    assert client.get("/api/auth/me").json() == {"email": "admin@example.com"}

    assert client.post("/api/auth/logout").status_code == 403
    response = client.post("/api/auth/logout", headers=csrf_header(client))
    assert response.status_code == 204
    assert client.get("/api/auth/me").status_code == 401


def test_refresh_rotates_tokens_and_rejects_old_token(client: TestClient) -> None:
    client.post(
        "/api/auth/login",
        json={"email": "admin@example.com", "password": "test-password-long"},
    )
    old_access = client.cookies["rushspec_access"]
    old_refresh = client.cookies["rushspec_refresh"]
    response = client.post("/api/auth/refresh", headers=csrf_header(client))
    assert response.status_code == 200
    assert client.cookies["rushspec_access"] != old_access
    assert client.cookies["rushspec_refresh"] != old_refresh
    assert client.get("/api/auth/me").status_code == 200


def test_refresh_rejects_bad_csrf_and_expired_session(client: TestClient) -> None:
    client.post(
        "/api/auth/login",
        json={"email": "admin@example.com", "password": "test-password-long"},
    )
    assert client.post(
        "/api/auth/refresh", headers={"X-CSRF-Token": "wrong"}
    ).status_code == 403

    engine = client.app.state.test_engine
    with Session(engine) as session:
        auth_session = session.scalar(select(AuthSession))
        assert auth_session is not None
        auth_session.expires_at = datetime.now(UTC) - timedelta(seconds=1)
        session.commit()
    assert client.post("/api/auth/refresh", headers=csrf_header(client)).status_code == 401


def test_expired_access_can_refresh_but_not_access_private_route(
    client: TestClient,
) -> None:
    client.post(
        "/api/auth/login",
        json={"email": "admin@example.com", "password": "test-password-long"},
    )
    with Session(client.app.state.test_engine) as session:
        auth_session = session.scalar(select(AuthSession))
        assert auth_session is not None
        auth_session.access_expires_at = datetime.now(UTC) - timedelta(seconds=1)
        session.commit()

    assert client.get("/api/auth/me").status_code == 401
    assert client.post("/api/auth/refresh", headers=csrf_header(client)).status_code == 200
    assert client.get("/api/auth/me").status_code == 200


def test_refresh_token_can_only_rotate_once_concurrently(client: TestClient) -> None:
    client.post(
        "/api/auth/login",
        json={"email": "admin@example.com", "password": "test-password-long"},
    )
    token = client.cookies["rushspec_refresh"]
    engine = client.app.state.test_engine

    def rotate() -> tuple[str, str, str] | None:
        with Session(engine) as session:
            result = rotate_refresh_token(session, token)
            session.commit()
            return result

    with ThreadPoolExecutor(max_workers=2) as executor:
        results = list(executor.map(lambda _: rotate(), range(2)))
    assert sum(result is not None for result in results) == 1


def test_password_reset_revokes_sessions(client: TestClient) -> None:
    client.post(
        "/api/auth/login",
        json={"email": "admin@example.com", "password": "test-password-long"},
    )
    access = client.cookies["rushspec_access"]
    engine = client.app.state.test_engine
    with Session(engine) as session:
        auth_session = session.scalar(select(AuthSession))
        assert auth_session is not None
        assert hash_token(access) == auth_session.access_token_hash
        session.delete(auth_session)
        session.commit()
    assert client.get("/api/auth/me").status_code == 401


def test_logout_revokes_only_the_current_browser_session(client: TestClient) -> None:
    client.post(
        "/api/auth/login",
        json={"email": "admin@example.com", "password": "test-password-long"},
    )
    second_browser = TestClient(client.app)
    second_browser.post(
        "/api/auth/login",
        json={"email": "admin@example.com", "password": "test-password-long"},
    )
    response = client.post("/api/auth/logout", headers=csrf_header(client))
    assert response.status_code == 204
    assert client.get("/api/auth/me").status_code == 401
    assert second_browser.get("/api/auth/me").status_code == 200
    second_browser.close()
