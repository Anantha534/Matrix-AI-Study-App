import logging
import uuid
from typing import Optional

from app.core.config import APP_ENV, FRONTEND_URL, PASSWORD_RESET_EXPIRE_MINUTES
from app.db.supabase import supabase
from app.models.auth_models import (
    ForgotPasswordResponse,
    LoginRequest,
    SignupRequest,
    UserResponse,
    VerifyResetTokenResponse,
)
from app.services.email_service import is_smtp_configured, send_password_reset_email
from app.services.jwt_service import (
    create_access_token,
    create_password_reset_token,
    verify_password_reset_token,
)
from app.utils.helpers import hash_password, password_fingerprint, verify_password

logger = logging.getLogger(__name__)

GENERIC_RESET_MESSAGE = (
    "If an account exists with that email, a password reset link has been sent."
)


class DuplicateAccountError(ValueError):
    """Raised when attempting to register with an email that already exists."""


class DatabaseUnavailableError(RuntimeError):
    """Raised when Supabase cannot be reached."""


def _is_unique_violation(exc: Exception) -> bool:
    message = str(exc).lower()
    return "duplicate key" in message or "unique constraint" in message or "23505" in message


def _is_connection_error(exc: Exception) -> bool:
    message = str(exc).lower()
    return any(
        token in message
        for token in (
            "getaddrinfo failed",
            "gaierror",
            "connecterror",
            "connection refused",
            "name or service not known",
            "temporary failure in name resolution",
            "timed out",
            "network is unreachable",
        )
    )


def _mask_email(email: str) -> str:
    if "@" not in email:
        return "***"
    local, domain = email.split("@", 1)
    if len(local) <= 2:
        masked_local = local[0] + "*"
    else:
        masked_local = local[0] + ("*" * (len(local) - 2)) + local[-1]
    return f"{masked_local}@{domain}"


def _find_user_by_email(email: str) -> Optional[dict]:
    normalized = email.strip().lower()
    try:
        response = (
            supabase.table("users")
            .select("id, name, email, password")
            .eq("email", normalized)
            .limit(1)
            .execute()
        )
        if response.data:
            return response.data[0]
        return None
    except Exception as exc:
        if _is_connection_error(exc):
            raise DatabaseUnavailableError(
                "Unable to connect to the database. Please verify Supabase is online and try again."
            ) from exc
        raise


def _find_user_by_id(user_id: str) -> Optional[dict]:
    try:
        response = (
            supabase.table("users")
            .select("id, name, email, password")
            .eq("id", user_id)
            .limit(1)
            .execute()
        )
        if response.data:
            return response.data[0]
        return None
    except Exception as exc:
        if _is_connection_error(exc):
            raise DatabaseUnavailableError(
                "Unable to connect to the database. Please verify Supabase is online and try again."
            ) from exc
        raise


# ── Signup ────────────────────────────────────────────────────────
async def signup_user(data: SignupRequest) -> UserResponse:
    email = str(data.email).strip().lower()
    existing = _find_user_by_email(email)
    if existing:
        raise DuplicateAccountError("An account with this email already exists")

    hashed = hash_password(data.password)
    user_id = str(uuid.uuid4())

    try:
        response = (
            supabase.table("users")
            .insert(
                {
                    "id": user_id,
                    "name": data.name.strip(),
                    "email": email,
                    "password": hashed,
                }
            )
            .execute()
        )
    except Exception as exc:
        if _is_unique_violation(exc):
            raise DuplicateAccountError("An account with this email already exists") from exc
        if _is_connection_error(exc):
            raise DatabaseUnavailableError(
                "Unable to connect to the database. Please verify Supabase is online and try again."
            ) from exc
        raise

    if not response.data:
        raise RuntimeError("Failed to create user — database returned no data")

    user = response.data[0]
    token = create_access_token(user["id"])

    return UserResponse(
        id=str(user["id"]),
        name=user["name"],
        email=user["email"],
        token=token,
    )


# ── Login ─────────────────────────────────────────────────────────
async def login_user(data: LoginRequest) -> UserResponse:
    email = str(data.email).strip().lower()
    user = _find_user_by_email(email)

    if not user or not verify_password(data.password, user.get("password", "")):
        raise ValueError("Invalid email or password")

    token = create_access_token(str(user["id"]))

    return UserResponse(
        id=str(user["id"]),
        name=user["name"],
        email=user["email"],
        token=token,
    )


# ── Current User Lookup ───────────────────────────────────────────
async def get_current_user(user_id: str) -> UserResponse:
    user = _find_user_by_id(user_id)
    if not user:
        raise ValueError("Account not found")

    return UserResponse(
        id=str(user["id"]),
        name=user["name"],
        email=user["email"],
    )


# ── Forgot Password ───────────────────────────────────────────────
async def request_password_reset(email: str) -> ForgotPasswordResponse:
    normalized = str(email).strip().lower()
    user = _find_user_by_email(normalized)

    if not user or not user.get("password"):
        return ForgotPasswordResponse(
            message=GENERIC_RESET_MESSAGE,
            email_sent=False,
        )

    pwd_fp = password_fingerprint(user["password"])
    reset_token = create_password_reset_token(
        user_id=str(user["id"]),
        pwd_fingerprint=pwd_fp,
        expire_minutes=PASSWORD_RESET_EXPIRE_MINUTES,
    )
    reset_url = f"{FRONTEND_URL.rstrip('/')}/reset-password?token={reset_token}"

    email_sent = False
    if is_smtp_configured():
        try:
            email_sent = send_password_reset_email(
                to_email=user["email"],
                user_name=user.get("name", ""),
                reset_url=reset_url,
                expire_minutes=PASSWORD_RESET_EXPIRE_MINUTES,
            )
        except Exception as exc:
            logger.exception("Failed to send password reset email: %s", exc)
            email_sent = False

        if email_sent:
            return ForgotPasswordResponse(
                message=GENERIC_RESET_MESSAGE,
                email_sent=True,
            )

    # Without SMTP, never leak tokens in production; expose preview only in dev/test
    if APP_ENV.lower() != "production":
        logger.info("Dev password reset link generated for user %s: %s", user["id"], reset_url)
        return ForgotPasswordResponse(
            message=GENERIC_RESET_MESSAGE,
            email_sent=False,
            dev_reset_token=reset_token,
            dev_reset_url=reset_url,
        )

    logger.warning(
        "Password reset requested in production without SMTP configured; email not delivered."
    )
    return ForgotPasswordResponse(
        message=GENERIC_RESET_MESSAGE,
        email_sent=False,
    )


# ── Verify Reset Token ────────────────────────────────────────────
async def verify_reset_token(token: str) -> VerifyResetTokenResponse:
    payload = verify_password_reset_token(token)
    if not payload:
        raise ValueError("This password reset link is invalid or has expired.")

    user = _find_user_by_id(payload["user_id"])
    if not user or not user.get("password"):
        raise ValueError("This password reset link is invalid or has expired.")

    if password_fingerprint(user["password"]) != payload["pwd"]:
        raise ValueError("This password reset link has already been used. Please request a new one.")

    return VerifyResetTokenResponse(
        valid=True,
        message="Reset link verified. Enter your new password below.",
        masked_email=_mask_email(user["email"]),
    )


# ── Reset Password ────────────────────────────────────────────────
async def reset_password(token: str, new_password: str) -> dict:
    payload = verify_password_reset_token(token)
    if not payload:
        raise ValueError("This password reset link is invalid or has expired.")

    user = _find_user_by_id(payload["user_id"])
    if not user or not user.get("password"):
        raise ValueError("This password reset link is invalid or has expired.")

    if password_fingerprint(user["password"]) != payload["pwd"]:
        raise ValueError("This password reset link has already been used. Please request a new one.")

    if verify_password(new_password, user["password"]):
        raise ValueError("Please choose a new password different from your current password.")

    hashed = hash_password(new_password)

    try:
        response = (
            supabase.table("users")
            .update({"password": hashed})
            .eq("id", str(user["id"]))
            .execute()
        )
    except Exception as exc:
        if _is_connection_error(exc):
            raise DatabaseUnavailableError(
                "Unable to connect to the database. Please verify Supabase is online and try again."
            ) from exc
        raise

    if not response.data:
        raise RuntimeError("Failed to update password — database returned no data")

    return {
        "message": "Your password has been reset successfully. You can now sign in with your new password."
    }
