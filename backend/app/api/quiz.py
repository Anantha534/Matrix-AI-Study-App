from fastapi import APIRouter, HTTPException, status

from app.dependencies.auth_dependency import CurrentUserId
from app.models.quiz_models import QuizRequest, QuizResponse
from app.services.ai_service import generate_quiz

router = APIRouter(prefix="/quiz", tags=["Quiz"])


@router.post(
    "/generate",
    response_model=QuizResponse,
    status_code=status.HTTP_200_OK,
)
async def generate_quiz_endpoint(
    data: QuizRequest,
    current_user_id: CurrentUserId,
):
    try:
        result = generate_quiz(
            document_id=data.document_id,
            topic=data.topic,
            num_questions=data.num_questions,
            difficulty=data.difficulty,
            user_id=current_user_id,
        )

        return QuizResponse(quiz=result["quiz"])

    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Quiz generation failed: {str(e)}",
        )
