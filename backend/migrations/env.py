import os
from logging.config import fileConfig

from alembic import context
from sqlalchemy import create_engine
from sqlalchemy.pool import NullPool

from app.db.base import Base
from app.db.session import database_url
from app.modules.auth import models as auth_models  # Registra as tabelas de autenticação.
from app.modules.ideas import models as idea_models  # Registra as tabelas de ideias.
from app.modules.modules import models as module_models  # Registra as tabelas de módulos.
from app.modules.projects import models as project_models  # Registra as tabelas de projetos.
from app.modules.requirements import models as requirement_models  # Registra as tabelas de requisitos.
from app.modules.users import models as user_models  # Registra as tabelas de usuários.

config = context.config
version_schema = os.getenv("RUSHSPEC_ALEMBIC_VERSION_SCHEMA")


def include_object(object_, name, type_, reflected, compare_to):
    if type_ == "table" and name == "alembic_version":
        return False
    return True

if config.config_file_name is not None:
    fileConfig(config.config_file_name)


def run_migrations_offline() -> None:
    context.configure(
        dialect_name="postgresql",
        target_metadata=Base.metadata,
        literal_binds=True,
        version_table_schema=version_schema,
        include_object=include_object,
    )

    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online() -> None:
    engine = create_engine(
        database_url(), poolclass=NullPool, connect_args={"connect_timeout": 3}
    )

    with engine.connect() as connection:
        context.configure(
            connection=connection,
            target_metadata=Base.metadata,
            version_table_schema=version_schema,
            include_object=include_object,
        )

        with context.begin_transaction():
            context.run_migrations()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
