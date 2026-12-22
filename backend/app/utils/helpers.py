import hashlib
import bcrypt


def hash_password(plain: str) -> str:
    return bcrypt.hashpw(
        plain.encode("utf-8"),
        bcrypt.gensalt(rounds=12),
    ).decode("utf-8")


def verify_password(plain: str, hashed: str) -> bool:
    if not plain or not hashed:
        return False
    try:
        return bcrypt.checkpw(
            plain.encode("utf-8"),
            hashed.encode("utf-8"),
        )
    except ValueError:
        return False


def password_fingerprint(hashed: str) -> str:
    """Short deterministic digest of a stored password hash.

    Used inside password-reset JWTs so tokens are automatically invalidated
    the moment the user's password changes (single-use without a DB table).
    """
    return hashlib.sha256(hashed.encode("utf-8")).hexdigest()[:16]
