import os
from collections.abc import Iterator

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.engine import URL
from sqlalchemy.orm import Session

from app.db.base import Base
from app.db.session import get_session
from app.main import create_app
from app.modules.auth.models import AuthSession
from app.modules.users.models import User


@pytest.fixture
def client() -> Iterator[TestClient]:
    engine = create_engine(
        URL.create(
            "postgresql+psycopg",
            username=os.getenv("POSTGRES_USER", "rushspec"),
            password=os.environ["POSTGRES_PASSWORD"],
            host=os.getenv("POSTGRES_HOST", "127.0.0.1"),
            port=int(os.getenv("POSTGRES_PORT", "55432")),
            database=os.getenv("POSTGRES_DB", "rushspec"),
        ),
        connect_args={"connect_timeout": 3},
    )
    Base.metadata.create_all(engine)
    with Session(engine) as session:
        session.query(AuthSession).delete()
        session.query(User).delete()
        session.commit()
    from app.modules.auth.service import password_hasher

    with Session(engine) as session:
        session.add(
            User(
                email="admin@example.com",
                password_hash=password_hasher.hash("test-password-long"),
            )
        )
        session.commit()
    application = create_app()
    application.state.test_engine = engine

    def get_test_session():
        with Session(engine) as session:
            yield session

    application.dependency_overrides[get_session] = get_test_session
    with TestClient(application) as test_client:
        yield test_client
    engine.dispose()
