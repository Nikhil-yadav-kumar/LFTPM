"""SQLAlchemy 2.x database engine, session factory, and declarative base.

This module lives in the infrastructure layer so that core domain logic
remains decoupled from SQLAlchemy and PostgreSQL.
"""

from collections.abc import Generator

from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

from app.core.config import settings


class Base(DeclarativeBase):
    """Base class for all SQLAlchemy 2.x ORM models."""


engine = create_engine(
    settings.database_url,
    echo=settings.database_echo,
    pool_pre_ping=True,
    pool_size=settings.database_pool_size,
    max_overflow=settings.database_max_overflow,
)

SessionLocal = sessionmaker(
    bind=engine,
    autocommit=False,
    autoflush=False,
    expire_on_commit=False,
    class_=Session,
)


def get_db_session() -> Generator[Session, None, None]:
    """Yield a scoped SQLAlchemy session and ensure it closes cleanly."""
    session = SessionLocal()
    try:
        yield session
    finally:
        session.close()
