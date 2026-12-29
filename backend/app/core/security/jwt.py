"""JWT access token and refresh token helpers."""

import hashlib
import secrets
import uuid
from datetime import UTC, datetime, timedelta

import jwt
from jwt import InvalidTokenError

from app.core.config import settings


def create_access_token(user_id: str, role: str) -> str:
    """Create a short-lived signed JWT access token with minimal claims."""
    now = datetime.now(UTC)
    expire = now + timedelta(minutes=settings.jwt_access_token_expire_minutes)
    payload = {
        "sub": user_id,
        "role": role,
        "iss": "lftpm-api",
        "aud": "lftpm-web",
        "iat": now,
        "exp": expire,
        "jti": str(uuid.uuid4()),
    }
    return jwt.encode(payload, settings.jwt_secret_key, algorithm=settings.jwt_algorithm)


def decode_access_token(token: str) -> dict:
    """Decode and validate a JWT access token."""
    try:
        return jwt.decode(
            token,
            settings.jwt_secret_key,
            algorithms=[settings.jwt_algorithm],
            audience="lftpm-web",
            issuer="lftpm-api",
        )
    except InvalidTokenError as exc:
        raise ValueError("Invalid or expired access token") from exc


def generate_refresh_token() -> str:
    """Generate a 64-byte URL-safe random refresh token."""
    return secrets.token_urlsafe(64)


def hash_token(raw_token: str) -> str:
    """Return the SHA-256 hex digest of a raw token for safe DB storage."""
    return hashlib.sha256(raw_token.encode("utf-8")).hexdigest()
