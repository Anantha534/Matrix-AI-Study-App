from fastapi import (
    APIRouter,
    HTTPException,
    status
)

from app.models.auth_models import (
    SignupRequest,
    LoginRequest,
    UserResponse
)

from app.services.auth_services import (
    signup_user,
    login_user
)

router = APIRouter(
    prefix="/auth",
    tags=["Auth"]
)


@router.post(
    "/signup",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED
)
async def signup(
    data: SignupRequest
):

    try:

        user = await signup_user(data)

        return user

    except ValueError as e:

        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )

    except Exception as e:

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Signup failed: {str(e)}"
        )


@router.post(
    "/login",
    response_model=UserResponse,
    status_code=status.HTTP_200_OK
)
async def login(
    data: LoginRequest
):

    try:

        user = await login_user(data)

        return user

    except ValueError as e:

        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=str(e)
        )

    except Exception as e:

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Login failed: {str(e)}"
        )