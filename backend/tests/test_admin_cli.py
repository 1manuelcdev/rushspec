from datetime import UTC, datetime, timedelta

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.cli.admin import main
from app.modules.auth.models import AuthSession
from app.modules.users.models import User


def test_admin_command_is_idempotent_and_password_reset_revokes_sessions(
    client, monkeypatch
) -> None:
    engine = client.app.state.test_engine
    input_answers = iter(["new-admin@example.com"])
    password_answers = iter(["initial-password-long", "initial-password-long"])
    monkeypatch.setattr("builtins.input", lambda _: next(input_answers))
    monkeypatch.setattr("app.cli.admin.getpass", lambda _: next(password_answers))
    monkeypatch.setattr("sys.argv", ["rushspec-admin", "create"])

    monkeypatch.setattr("app.cli.admin.get_engine", lambda: engine)
    main()
    with Session(engine) as session:
        created = session.scalar(
            select(User).where(User.email == "new-admin@example.com")
        )
        assert created is not None

    input_answers = iter(["new-admin@example.com"])
    password_answers = iter(["ignored-password-long", "ignored-password-long"])
    main()
    with Session(engine) as session:
        user = session.scalar(
            select(User).where(User.email == "new-admin@example.com")
        )
        assert user is not None
        session.add(
            AuthSession(
                user_id=user.id,
                refresh_token_hash="a" * 64,
                access_token_hash="b" * 64,
                csrf_token_hash="c" * 64,
                expires_at=datetime.now(UTC) + timedelta(days=1),
                access_expires_at=datetime.now(UTC) + timedelta(minutes=1),
            )
        )
        session.commit()
    input_answers = iter(["new-admin@example.com"])
    password_answers = iter(["replacement-password-long", "replacement-password-long"])
    monkeypatch.setattr("sys.argv", ["rushspec-admin", "reset-password"])
    main()

    with Session(engine) as session:
        assert session.scalar(
            select(User).where(User.email == "new-admin@example.com")
        ) is not None
        assert session.scalar(select(AuthSession)) is None
