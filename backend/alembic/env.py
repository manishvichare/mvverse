"""
alembic/env.py
Wires Alembic to the app's SQLAlchemy Base (for autogenerate) and to
app.config.settings for the real database URL — so .env stays the single
source of truth and nothing is duplicated in alembic.ini.
"""

from logging.config import fileConfig

from alembic import context
from sqlalchemy import engine_from_config, pool

# --- Make app importable ------------------------------------------------
# alembic.ini sets prepend_sys_path = . so this works when run from backend/.
from app.config.database import Base
from app.config.settings import settings

# Import every model so their tables register on Base.metadata before
# autogenerate compares it against the live database.
from app import models  # noqa: F401

# Alembic Config object, provides access to values in alembic.ini.
config = context.config

# Override the sqlalchemy.url from alembic.ini with the real one from .env.
config.set_main_option("sqlalchemy.url", settings.DATABASE_URL.replace("%", "%%"))

# Interpret the config file for Python logging.
if config.config_file_name is not None:
    fileConfig(config.config_file_name)

# Target metadata for 'autogenerate' support.
target_metadata = Base.metadata


def run_migrations_offline() -> None:
    """Run migrations in 'offline' mode (generates SQL without a live DB connection)."""
    url = config.get_main_option("sqlalchemy.url")
    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
    )

    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online() -> None:
    """Run migrations in 'online' mode (connects to the DB directly)."""
    connectable = engine_from_config(
        config.get_section(config.config_ini_section, {}),
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
    )

    with connectable.connect() as connection:
        context.configure(connection=connection, target_metadata=target_metadata)

        with context.begin_transaction():
            context.run_migrations()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
