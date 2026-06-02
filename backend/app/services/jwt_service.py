from jose import jwt, JWTError

from datetime import (
    datetime,
    timezone,
    timedelta
)

from typing import Optional

from app.core.config import (
    JWT_SECRET_KEY,
    JWT_ALGORITHM,
    JWT_EXPIRE_MINUTES
)


# ─────────────────────────────────────────────────────
# Create JWT Token
# ─────────────────────────────────────────────────────

def create_access_token(
    user_id: str,
    extra_claims: dict = {}
) -> str:

    now = datetime.now(
        timezone.utc
    )

    expire = now + timedelta(
        minutes=JWT_EXPIRE_MINUTES
    )

    payload = {

        "sub": user_id,

        "iat": now,

        "exp": expire,

        **extra_claims,
    }

    token = jwt.encode(
        payload,
        JWT_SECRET_KEY,
        algorithm=JWT_ALGORITHM
    )

    return token


# ─────────────────────────────────────────────────────
# Verify JWT Token
# ─────────────────────────────────────────────────────

def verify_access_token(
    token: str
) -> Optional[str]:

    try:

        payload = jwt.decode(
            token,
            JWT_SECRET_KEY,
            algorithms=[JWT_ALGORITHM]
        )

        user_id: str = payload.get(
            "sub"
        )

        if not user_id:
            return None

        return user_id

    except JWTError:

        return None


# ─────────────────────────────────────────────────────
# Decode Token Without Verification
# Debug / Inspection Only
# ─────────────────────────────────────────────────────

def decode_token_unverified(
    token: str
) -> dict:

    return jwt.decode(

        token,

        JWT_SECRET_KEY,

        algorithms=[JWT_ALGORITHM],

        options={
            "verify_signature": False
        }
    )