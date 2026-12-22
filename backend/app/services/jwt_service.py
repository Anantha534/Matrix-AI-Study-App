from datetime import datetime, timedelta, timezone
from typing import Optional

from jose import JWTError, jwt

from app.core.config import (
    JWT_ALGORITHM,
    JWT_EXPIRE_MINUTES,
    JWT_SECRET_KEY,
    PASSWORD_RESET_EXPIRE_MINUTES,
)

TOKEN_TYPE_ACCESS = "access"
TOKEN_TYPE_PASSWORD_RESET = "password_reset"


def create_access_token(
    user_id: str,
    extra_claims: Optional[dict] = None,
) -> str:
    now = datetime.now(timezone.utc)
    expire = now + timedelta(minutes=JWT_EXPIRE_MINUTES)

    payload = {
        "sub": user_id,
        "type": TOKEN_TYPE_ACCESS,
        "iat": now,
        "exp": expire,
        **(extra_claims or {}),
    }

    return jwt.encode(payload, JWT_SECRET_KEY, algorithm=JWT_ALGORITHM)


def verify_access_token(token: str) -> Optional[str]:
    try:
        payload = jwt.decode(
            token,
            JWT_SECRET_KEY,
            algorithms=[JWT_ALGORITHM],
        )

        # Prevent password-reset tokens from authenticating API requests
        token_type = payload.get("type")
        if token_type is not None and token_type != TOKEN_TYPE_ACCESS:
            return None

        user_id: Optional[str] = payload.get("sub")
        if not user_id:
            return None

        return user_id
    except JWTError:
        return None


def create_password_reset_token(
    user_id: str,
    pwd_fingerprint: str,
    expire_minutes: Optional[int] = None,
) -> str:
    now = datetime.now(timezone.utc)
    minutes = expire_minutes if expire_minutes is not None else PASSWORD_RESET_EXPIRE_MINUTES
    expire = now + timedelta(minutes=minutes)

    payload = {
        "sub": user_id,
        "type": TOKEN_TYPE_PASSWORD_RESET,
        "pwd": pwd_fingerprint,
        "iat": now,
        "exp": expire,
    }

    return jwt.encode(payload, JWT_SECRET_KEY, algorithm=JWT_ALGORITHM)


def verify_password_reset_token(token: str) -> Optional[dict]:
    try:
        payload = jwt.decode(
            token,
            JWT_SECRET_KEY,
            algorithms=[JWT_ALGORITHM],
        )

        if payload.get("type") != TOKEN_TYPE_PASSWORD_RESET:
            return None

        user_id = payload.get("sub")
        pwd_fp = payload.get("pwd")
        if not user_id or not pwd_fp:
            return None

        return {"user_id": user_id, "pwd": pwd_fp}
    except JWTError:
        return None


def decode_token_unverified(token: str) -> dict:
    return jwt.decode(
        token,
        JWT_SECRET_KEY,
        algorithms=[JWT_ALGORITHM],
        options={"verify_signature": False},
    )
