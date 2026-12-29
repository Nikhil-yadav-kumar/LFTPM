"""Pydantic V2 request and response schemas for IAM authentication."""

import uuid
from typing import Literal

from pydantic import BaseModel, Field


class SignupRequest(BaseModel):
    """New user signup payload."""

    email: str = Field(..., min_length=3, max_length=255)
    full_name: str = Field(..., min_length=2, max_length=120)
    password: str = Field(..., min_length=6, max_length=128)
    role: Literal["consumer", "farmer"] = "consumer"


class LoginRequest(BaseModel):
    """Login credentials payload."""

    email: str = Field(..., min_length=3, max_length=255)
    password: str = Field(..., min_length=6, max_length=128)


class ForgotPasswordRequest(BaseModel):
    """Request a password reset token."""

    email: str = Field(..., min_length=3, max_length=255)


class ResetPasswordRequest(BaseModel):
    """Complete password reset using a token."""

    token: str = Field(..., min_length=10)
    new_password: str = Field(..., min_length=6, max_length=128)


class UserResponse(BaseModel):
    """Public user profile returned by /auth/me and /auth/login."""

    id: uuid.UUID
    email: str
    full_name: str
    role: str
    is_active: bool


class TokenResponse(BaseModel):
    """Access token response (refresh token is sent via HttpOnly cookie)."""

    access_token: str
    token_type: str = "bearer"
    user: UserResponse


class MessageResponse(BaseModel):
    """Simple status message response."""

    message: str
    reset_token: str | None = None
