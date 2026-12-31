"""
app/config/database.py
SQLAlchemy engine + session factory, plus the per-request DB dependency
used by every route (Depends(get_db)).
"""

from collections.abc import Generator

from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

from app.config.settings import settings

# SQLite needs this connect_arg when used with FastAPI's threaded requests.
connect_args = (
    {"check_same_thread": False} if settings.DATABASE_URL.startswith("sqlite") else {}
)

engine = create_engine(settings.DATABASE_URL, connect_args=connect_args)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


class Base(DeclarativeBase):
    """Base class every model inherits from."""
    pass


def get_db() -> Generator:
    """
    FastAPI dependency — yields a DB session for the lifetime of one request,
    and always closes it afterward.

    Usage in a route:
        def list_projects(db: Session = Depends(get_db)):
            ...
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
