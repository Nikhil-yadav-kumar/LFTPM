"""SQLAlchemy repository for IAM users, sessions, and reset tokens."""

import uuid
from datetime import datetime

from sqlalchemy import select, update
from sqlalchemy.orm import Session, joinedload

from app.models.iam.models import (
    PasswordResetToken,
    RefreshSession,
    Role,
    User,
    UserRole,
)


class IAMRepository:
    """Encapsulates database queries for authentication."""

    def __init__(self, db: Session) -> None:
        self.db = db

    def get_user_by_email(self, email: str) -> User | None:
        stmt = (
            select(User)
            .options(joinedload(User.roles).joinedload(UserRole.role))
            .where(User.email == email.lower())
        )
        return self.db.scalar(stmt)

    def get_user_by_id(self, user_id: uuid.UUID) -> User | None:
        stmt = (
            select(User)
            .options(joinedload(User.roles).joinedload(UserRole.role))
            .where(User.id == user_id)
        )
        return self.db.scalar(stmt)

    def get_primary_role(self, user: User) -> str:
        if user.roles:
            return user.roles[0].role.name
        return "consumer"

    def create_refresh_session(
        self, user_id: uuid.UUID, token_hash: str, expires_at: datetime
    ) -> RefreshSession:
        session = RefreshSession(
            user_id=user_id,
            token_hash=token_hash,
            expires_at=expires_at,
        )
        self.db.add(session)
        self.db.flush()
        return session

    def get_refresh_session_by_hash(self, token_hash: str) -> RefreshSession | None:
        stmt = select(RefreshSession).where(RefreshSession.token_hash == token_hash)
        return self.db.scalar(stmt)

    def revoke_session(self, session: RefreshSession) -> None:
        session.is_revoked = True
        self.db.flush()

    def revoke_all_user_sessions(self, user_id: uuid.UUID) -> None:
        stmt = (
            update(RefreshSession)
            .where(RefreshSession.user_id == user_id)
            .values(is_revoked=True)
        )
        self.db.execute(stmt)

    def create_password_reset_token(
        self, user_id: uuid.UUID, token_hash: str, expires_at: datetime
    ) -> PasswordResetToken:
        record = PasswordResetToken(
            user_id=user_id,
            token_hash=token_hash,
            expires_at=expires_at,
        )
        self.db.add(record)
        self.db.flush()
        return record

    def get_valid_reset_token(self, token_hash: str, now: datetime) -> PasswordResetToken | None:
        stmt = select(PasswordResetToken).where(
            PasswordResetToken.token_hash == token_hash,
            PasswordResetToken.is_used.is_(False),
            PasswordResetToken.expires_at > now,
        )
        return self.db.scalar(stmt)

    def ensure_default_role(self, role_name: str = "consumer") -> Role:
        role = self.db.scalar(select(Role).where(Role.name == role_name))
        if role is None:
            role = Role(name=role_name)
            self.db.add(role)
            self.db.flush()
        return role

    def create_user(
        self, email: str, full_name: str, password_hash: str, role_name: str = "consumer"
    ) -> User:
        role = self.ensure_default_role(role_name)
        user = User(
            email=email.lower(),
            full_name=full_name,
            password_hash=password_hash,
            is_active=True,
        )
        self.db.add(user)
        self.db.flush()
        self.db.add(UserRole(user_id=user.id, role_id=role.id))
        self.db.flush()
        return user
