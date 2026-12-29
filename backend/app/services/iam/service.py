"""Application service for IAM authentication workflows."""

from datetime import UTC, datetime, timedelta

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security.jwt import (
    create_access_token,
    generate_refresh_token,
    hash_token,
)
from app.core.security.password import hash_password, verify_password
from app.infrastructure.cache.redis_client import (
    clear_failed_logins,
    is_login_rate_limited,
    record_failed_login,
)
from app.repositories.iam.repository import IAMRepository
from app.schemas.iam.schemas import TokenResponse, UserResponse


class AuthService:
    """Coordinates login, refresh token rotation, logout, and password reset."""

    def __init__(self, db: Session) -> None:
        self.db = db
        self.repo = IAMRepository(db)

    def signup(
        self, email: str, full_name: str, password: str, role: str
    ) -> tuple[TokenResponse, str]:
        """Create a new user account and issue access + refresh tokens."""
        if self.repo.get_user_by_email(email) is not None:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="An account with this email already exists",
            )

        user = self.repo.create_user(
            email=email,
            full_name=full_name,
            password_hash=hash_password(password),
            role_name=role,
        )
        access_token = create_access_token(str(user.id), role)
        raw_refresh = generate_refresh_token()
        expires_at = datetime.now(UTC) + timedelta(days=settings.jwt_refresh_token_expire_days)
        self.repo.create_refresh_session(user.id, hash_token(raw_refresh), expires_at)
        self.db.commit()

        user_dto = UserResponse(
            id=user.id,
            email=user.email,
            full_name=user.full_name,
            role=role,
            is_active=user.is_active,
        )
        return TokenResponse(access_token=access_token, user=user_dto), raw_refresh

    def login(self, email: str, password: str, client_ip: str) -> tuple[TokenResponse, str]:
        """Authenticate user, enforce Redis rate limits, and issue access + refresh tokens."""
        rate_key = f"{client_ip}:{email.lower()}"
        if is_login_rate_limited(rate_key):
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail="Too many failed login attempts. Please try again later.",
            )

        user = self.repo.get_user_by_email(email)
        if user is None or not verify_password(password, user.password_hash):
            record_failed_login(rate_key)
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password",
            )

        if not user.is_active:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="User account is inactive",
            )

        clear_failed_logins(rate_key)
        role = self.repo.get_primary_role(user)
        access_token = create_access_token(str(user.id), role)

        raw_refresh = generate_refresh_token()
        expires_at = datetime.now(UTC) + timedelta(days=settings.jwt_refresh_token_expire_days)
        self.repo.create_refresh_session(user.id, hash_token(raw_refresh), expires_at)
        self.db.commit()

        user_dto = UserResponse(
            id=user.id,
            email=user.email,
            full_name=user.full_name,
            role=role,
            is_active=user.is_active,
        )
        return TokenResponse(access_token=access_token, user=user_dto), raw_refresh

    def refresh(self, raw_refresh_token: str | None) -> tuple[TokenResponse, str]:
        """Rotate refresh token; revoke all user sessions if a revoked token is replayed."""
        if not raw_refresh_token:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Missing refresh token",
            )

        token_digest = hash_token(raw_refresh_token)
        session = self.repo.get_refresh_session_by_hash(token_digest)
        if session is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid refresh token",
            )

        # Replay detection: if already revoked, revoke all sessions for this user
        if session.is_revoked:
            self.repo.revoke_all_user_sessions(session.user_id)
            self.db.commit()
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Refresh token replay detected. All sessions revoked.",
            )

        if session.expires_at <= datetime.now(UTC):
            self.repo.revoke_session(session)
            self.db.commit()
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Refresh token expired",
            )

        user = self.repo.get_user_by_id(session.user_id)
        if user is None or not user.is_active:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="User not found or inactive",
            )

        # Rotate: revoke old session and issue a new pair
        self.repo.revoke_session(session)
        role = self.repo.get_primary_role(user)
        access_token = create_access_token(str(user.id), role)
        new_raw_refresh = generate_refresh_token()
        expires_at = datetime.now(UTC) + timedelta(days=settings.jwt_refresh_token_expire_days)
        self.repo.create_refresh_session(user.id, hash_token(new_raw_refresh), expires_at)
        self.db.commit()

        user_dto = UserResponse(
            id=user.id,
            email=user.email,
            full_name=user.full_name,
            role=role,
            is_active=user.is_active,
        )
        return TokenResponse(access_token=access_token, user=user_dto), new_raw_refresh

    def logout(self, raw_refresh_token: str | None) -> None:
        """Revoke the current refresh session if present."""
        if not raw_refresh_token:
            return
        session = self.repo.get_refresh_session_by_hash(hash_token(raw_refresh_token))
        if session and not session.is_revoked:
            self.repo.revoke_session(session)
            self.db.commit()

    def forgot_password(self, email: str) -> str | None:
        """Create a 30-minute password reset token if the user exists."""
        user = self.repo.get_user_by_email(email)
        if user is None:
            return None
        raw_token = generate_refresh_token()
        expires_at = datetime.now(UTC) + timedelta(minutes=30)
        self.repo.create_password_reset_token(user.id, hash_token(raw_token), expires_at)
        self.db.commit()
        return raw_token

    def reset_password(self, raw_token: str, new_password: str) -> None:
        """Verify reset token, update Argon2id password hash, and revoke all sessions."""
        record = self.repo.get_valid_reset_token(hash_token(raw_token), datetime.now(UTC))
        if record is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid or expired password reset token",
            )
        user = self.repo.get_user_by_id(record.user_id)
        if user is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

        user.password_hash = hash_password(new_password)
        record.is_used = True
        self.repo.revoke_all_user_sessions(user.id)
        self.db.commit()
