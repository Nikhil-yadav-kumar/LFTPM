"""Application configuration managed via Pydantic V2 Settings.

Loads environment variables from ``backend/.env`` (when present) and the
process environment. No secrets or production credentials are hardcoded.
"""

from functools import lru_cache
from typing import Annotated, Literal

from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, NoDecode, SettingsConfigDict


class Settings(BaseSettings):
    """Centralized, validated application settings."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    # Application
    app_name: str = Field(default="Local Farm-to-Table Marketplace")
    app_env: Literal["development", "staging", "production", "testing"] = Field(
        default="development"
    )
    app_debug: bool = Field(default=False)
    app_version: str = Field(default="0.1.0")
    api_v1_prefix: str = Field(default="/api/v1")

    # Server
    host: str = Field(default="127.0.0.1")
    port: int = Field(default=8000, ge=1, le=65535)

    # CORS (accepts comma-separated string or list)
    cors_origins: Annotated[list[str], NoDecode] = Field(
        default_factory=lambda: ["http://localhost:5173"]
    )

    # Database (PostgreSQL 16+ with psycopg v3 driver)
    database_url: str = Field(
        default="postgresql+psycopg://postgres:CHANGE_ME@localhost:5432/lftpm_db"
    )
    database_echo: bool = Field(default=False)
    database_pool_size: int = Field(default=10, ge=1)
    database_max_overflow: int = Field(default=20, ge=0)

    # Redis (caching and Pub/Sub)
    redis_url: str = Field(default="redis://localhost:6379/0")

    # Security (PyJWT / Argon2id)
    jwt_secret_key: str = Field(default="CHANGE_ME_SET_IN_ENV")
    jwt_algorithm: str = Field(default="HS256")
    jwt_access_token_expire_minutes: int = Field(default=30, ge=1)
    jwt_refresh_token_expire_days: int = Field(default=7, ge=1)

    # Firebase (Cloud Messaging & Storage)
    firebase_project_id: str | None = Field(default=None)
    firebase_storage_bucket: str | None = Field(default=None)
    firebase_credentials_path: str | None = Field(default=None)

    @field_validator("cors_origins", mode="before")
    @classmethod
    def parse_cors_origins(cls, value: str | list[str]) -> list[str]:
        """Accept either a comma-separated string or a list of origins."""
        if isinstance(value, str):
            return [origin.strip() for origin in value.split(",") if origin.strip()]
        return value


@lru_cache
def get_settings() -> Settings:
    """Return a cached instance of application settings."""
    return Settings()


settings = get_settings()
