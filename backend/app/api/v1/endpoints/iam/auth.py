"""Authentication API endpoints (Page 1: login, refresh, logout, password reset, me)."""

from fastapi import APIRouter, Cookie, Depends, Request, Response, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_db
from app.core.config import settings
from app.models.iam.models import User
from app.repositories.iam.repository import IAMRepository
from app.schemas.iam.schemas import (
    ForgotPasswordRequest,
    LoginRequest,
    MessageResponse,
    SignupRequest,
    ResetPasswordRequest,
    TokenResponse,
    UserResponse,
)
from app.services.iam.service import AuthService

router = APIRouter(prefix="/auth", tags=["Authentication"])

REFRESH_COOKIE_NAME = "lftpm_refresh_token"


def _set_refresh_cookie(response: Response, raw_token: str) -> None:
    response.set_cookie(
        key=REFRESH_COOKIE_NAME,
        value=raw_token,
        httponly=True,
        secure=settings.app_env == "production",
        samesite="strict",
        max_age=settings.jwt_refresh_token_expire_days * 24 * 60 * 60,
        path="/api/v1/auth",
    )


@router.post("/signup", status_code=status.HTTP_201_CREATED, response_model=TokenResponse)
def signup(
    payload: SignupRequest,
    response: Response,
    db: Session = Depends(get_db),
) -> TokenResponse:
    """Sign up a new consumer or farmer account."""
    token_response, raw_refresh = AuthService(db).signup(
        email=payload.email,
        full_name=payload.full_name,
        password=payload.password,
        role=payload.role,
    )
    _set_refresh_cookie(response, raw_refresh)
    return token_response


@router.post("/login", response_model=TokenResponse)
def login(
    payload: LoginRequest,
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
) -> TokenResponse:
    """Authenticate with email & password and receive a 15-min access JWT + HttpOnly refresh cookie."""
    client_ip = request.client.host if request.client else "unknown"
    token_response, raw_refresh = AuthService(db).login(payload.email, payload.password, client_ip)
    _set_refresh_cookie(response, raw_refresh)
    return token_response


@router.post("/refresh", response_model=TokenResponse)
def refresh(
    response: Response,
    lftpm_refresh_token: str | None = Cookie(default=None),
    db: Session = Depends(get_db),
) -> TokenResponse:
    """Rotate refresh token cookie and issue a new access JWT."""
    token_response, new_raw_refresh = AuthService(db).refresh(lftpm_refresh_token)
    _set_refresh_cookie(response, new_raw_refresh)
    return token_response


@router.post("/logout", status_code=status.HTTP_200_OK, response_model=MessageResponse)
def logout(
    response: Response,
    lftpm_refresh_token: str | None = Cookie(default=None),
    db: Session = Depends(get_db),
) -> MessageResponse:
    """Revoke current refresh session and clear the refresh cookie."""
    AuthService(db).logout(lftpm_refresh_token)
    response.delete_cookie(key=REFRESH_COOKIE_NAME, path="/api/v1/auth")
    return MessageResponse(message="Logged out successfully")


@router.post("/forgot-password", response_model=MessageResponse)
def forgot_password(
    payload: ForgotPasswordRequest,
    db: Session = Depends(get_db),
) -> MessageResponse:
    """Generate a password reset token (returned in dev mode for local testing)."""
    raw_token = AuthService(db).forgot_password(payload.email)
    return MessageResponse(
        message="If an account with that email exists, a reset link has been generated.",
        reset_token=raw_token if settings.app_debug else None,
    )


@router.post("/reset-password", response_model=MessageResponse)
def reset_password(
    payload: ResetPasswordRequest,
    db: Session = Depends(get_db),
) -> MessageResponse:
    """Reset password using a valid reset token."""
    AuthService(db).reset_password(payload.token, payload.new_password)
    return MessageResponse(message="Password has been reset successfully")


@router.get("/me", response_model=UserResponse)
def get_me(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> UserResponse:
    """Return the currently authenticated user's profile."""
    role = IAMRepository(db).get_primary_role(current_user)
    return UserResponse(
        id=current_user.id,
        email=current_user.email,
        full_name=current_user.full_name,
        role=role,
        is_active=current_user.is_active,
    )
