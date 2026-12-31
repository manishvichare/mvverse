"""
app/config/settings.py
Reads environment variables (.env) and exposes them as a typed settings object.
"""

from functools import lru_cache
from pydantic import SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    # --- App ---
    APP_NAME: str = "Manish Vichare Portfolio API"
    ENV: str = "development"  # development | production
    DEBUG: bool = True

    # --- Database ---
    DATABASE_URL: str = "sqlite:///./mvverse.db"
    # Example for Postgres:
    # DATABASE_URL: str = "postgresql+psycopg2://user:password@localhost:5432/mvverse"

    # --- Auth / JWT ---
    SECRET_KEY: str = "change-this-secret-key-in-.env"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 1 day

    # --- CORS ---
    ALLOWED_ORIGINS: list[str] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ]

    # --- Uploads ---
    STORAGE_DRIVER: str = "local"  # local | s3 | supabase
    UPLOAD_DIR: str = "uploads"
    MAX_UPLOAD_SIZE_MB: int = 5
    S3_BUCKET: str = ""
    S3_REGION: str = "us-east-1"
    S3_ENDPOINT_URL: str = ""  # Optional for S3-compatible providers
    S3_PUBLIC_BASE_URL: str = ""  # Public bucket or CDN URL, without a trailing path
    SUPABASE_URL: str = ""
    SUPABASE_SECRET_KEY: str = ""
    SUPABASE_BUCKET: str = "mvverse-files"
    PUBLIC_API_BASE_URL: str = ""  # Hosted backend origin, e.g. https://api.example.com

    # Gmail notifications for contact submissions. Keep credentials server-side.
    SMTP_HOST: str = "smtp.gmail.com"
    SMTP_PORT: int = 587
    SMTP_EMAIL: str = ""
    SMTP_APP_PASSWORD: SecretStr = SecretStr("")
    NOTIFICATION_EMAIL: str = ""

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")


@lru_cache
def get_settings() -> Settings:
    """Cached settings instance — import this, don't instantiate Settings() directly."""
    return Settings()


settings = get_settings()
