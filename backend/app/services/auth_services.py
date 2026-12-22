import uuid

from app.models.auth_models import  (
    SignupRequest,
    LoginRequest,
    UserResponse
)

from app.services.jwt_service import (
    create_access_token
)

from app.db.supabase import supabase

from app.utils.helpers import (
    hash_password,
    verify_password
)


# ── Signup ────────────────────────────────────────────────────────
async def signup_user(data: SignupRequest) -> UserResponse:

    # 1. Check duplicate email
    existing = supabase.table("users") \
        .select("id") \
        .eq("email", data.email) \
        .execute()

    if existing.data:
        raise ValueError("An account with this email already exists")

    # 2. Hash password
    hashed = hash_password(data.password)

    # 3. Insert user
    response = supabase.table("users").insert({
        "id":       str(uuid.uuid4()),
        "name":     data.name,
        "email":    data.email,
        "password": hashed,
    }).execute()

    if not response.data:
        raise RuntimeError("Failed to create user — database returned no data")

    user = response.data[0]

    # 4. Generate token
    token = create_access_token(user["id"])

    return UserResponse(
        id=    user["id"],
        name=  user["name"],
        email= user["email"],
        token= token,
    )


# ── Login ─────────────────────────────────────────────────────────
async def login_user(data: LoginRequest) -> UserResponse:

    # 1. Fetch user by email
    response = supabase.table("users") \
        .select("id, name, email, password") \
        .eq("email", data.email) \
        .execute()

    if not response.data:
        raise ValueError("Invalid email or password")

    user = response.data[0]

    # 2. Verify password
    if not verify_password(data.password, user["password"]):
        raise ValueError("Invalid email or password")

    # 3. Generate token
    token = create_access_token(user["id"])

    return UserResponse(
        id=    user["id"],
        name=  user["name"],
        email= user["email"],
        token= token,
    )