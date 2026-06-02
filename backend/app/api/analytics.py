from fastapi import APIRouter, HTTPException, status

from app.dependencies.auth_dependency import CurrentUserId
from app.models.analytics_models import AnalyticsResponse
from app.services.analytics_service import get_user_analytics

router = APIRouter(prefix="/analytics", tags=["Analytics"])


@router.get(
    "/overview",
    response_model=AnalyticsResponse,
    status_code=status.HTTP_200_OK,
)
async def get_analytics(
    current_user_id: CurrentUserId,
):
    try:
        data = get_user_analytics(current_user_id)
        return AnalyticsResponse(**data)

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch analytics: {str(e)}",
        )
