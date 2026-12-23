from pathlib import Path
from pydantic import AnyHttpUrl
from pydantic_settings import BaseSettings, SettingsConfigDict

_BACKEND_ENV_FILE = Path(__file__).resolve().parents[2] / '.env'


class AppSettings(BaseSettings):
    GEMINI_API_KEY: str
    SUPABASE_URL: AnyHttpUrl
    SUPABASE_KEY: str
    SUPABASE_SERVICE_ROLE_KEY: str | None = None
    JWT_SECRET_KEY: str
    JWT_ALGORITHM: str = 'HS256'
    JWT_EXPIRE_MINUTES: int = 60
    PASSWORD_RESET_EXPIRE_MINUTES: int = 30
    APP_ENV: str = 'development'
    FRONTEND_URL: str = 'http://localhost:3000'
    ALLOWED_ORIGINS: str = 'http://localhost:3000,http://localhost:5173'
    TRUSTED_HOSTS: str = 'localhost,127.0.0.1,testserver'
    FORCE_HTTPS: bool = False

    # AI request timeout budgets (seconds)
    AI_CHAT_TIMEOUT_SECONDS: int = 30
    AI_GENERATION_TIMEOUT_SECONDS: int = 45
    AI_MAX_CONTEXT_CHARS: int = 6000

    # Optional SMTP settings for real password-reset email delivery
    SMTP_HOST: str | None = None
    SMTP_PORT: int = 587
    SMTP_USERNAME: str | None = None
    SMTP_PASSWORD: str | None = None
    SMTP_FROM_EMAIL: str | None = None
    SMTP_USE_TLS: bool = True

    model_config = SettingsConfigDict(
        env_file=str(_BACKEND_ENV_FILE),
        env_file_encoding='utf-8'
    )


settings = AppSettings()


def _coerce_list(value):
    if isinstance(value, str):
        return [item.strip() for item in value.split(',') if item.strip()]
    return value


GEMINI_API_KEY = settings.GEMINI_API_KEY
SUPABASE_URL = str(settings.SUPABASE_URL)
SUPABASE_KEY = settings.SUPABASE_KEY
SUPABASE_SERVICE_ROLE_KEY = settings.SUPABASE_SERVICE_ROLE_KEY
JWT_SECRET_KEY = settings.JWT_SECRET_KEY
JWT_ALGORITHM = settings.JWT_ALGORITHM
JWT_EXPIRE_MINUTES = settings.JWT_EXPIRE_MINUTES
PASSWORD_RESET_EXPIRE_MINUTES = settings.PASSWORD_RESET_EXPIRE_MINUTES
APP_ENV = settings.APP_ENV
FRONTEND_URL = settings.FRONTEND_URL
ALLOWED_ORIGINS = _coerce_list(settings.ALLOWED_ORIGINS)
TRUSTED_HOSTS = _coerce_list(settings.TRUSTED_HOSTS)
FORCE_HTTPS = settings.FORCE_HTTPS

AI_CHAT_TIMEOUT_SECONDS = settings.AI_CHAT_TIMEOUT_SECONDS
AI_GENERATION_TIMEOUT_SECONDS = settings.AI_GENERATION_TIMEOUT_SECONDS
AI_MAX_CONTEXT_CHARS = settings.AI_MAX_CONTEXT_CHARS

SMTP_HOST = settings.SMTP_HOST
SMTP_PORT = settings.SMTP_PORT
SMTP_USERNAME = settings.SMTP_USERNAME
SMTP_PASSWORD = settings.SMTP_PASSWORD
SMTP_FROM_EMAIL = settings.SMTP_FROM_EMAIL
SMTP_USE_TLS = settings.SMTP_USE_TLS
