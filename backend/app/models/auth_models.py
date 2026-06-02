from pydantic import BaseModel, EmailStr, field_validator
from typing import Optional


class SignupRequest(BaseModel):

    name: str
    email: EmailStr
    password: str

    @field_validator("name")
    @classmethod
    def name_must_be_valid(cls, v: str) -> str:

        v = v.strip()

        if len(v) < 2:
            raise ValueError(
                "Name must be at least 2 characters"
            )

        if len(v) > 50:
            raise ValueError(
                "Name must be under 50 characters"
            )

        return v

    @field_validator("password")
    @classmethod
    def password_must_be_strong(cls, v: str) -> str:

        if len(v) < 8:
            raise ValueError(
                "Password must be at least 8 characters"
            )

        if not any(c.isupper() for c in v):
            raise ValueError(
                "Password must contain at least one uppercase letter"
            )

        if not any(c.isdigit() for c in v):
            raise ValueError(
                "Password must contain at least one number"
            )

        return v

    model_config = {
        "str_strip_whitespace": True
    }


class LoginRequest(BaseModel):

    email: EmailStr
    password: str

    model_config = {
        "str_strip_whitespace": True
    }


class UserResponse(BaseModel):

    id: str
    name: str
    email: EmailStr
    token: Optional[str] = None