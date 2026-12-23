import asyncio
import logging
import time
from fastapi import APIRouter, HTTPException, status

from app.dependencies.auth_dependency import CurrentUserId
from app.models.quiz_models import QuizRequest, QuizResponse
from app.services.ai_service import generate_quiz
from app.services.document_service import get_document_by_id

logger = logging.getLogger(__name__)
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
    start_time = time.perf_counter()
    ownership_ms = 0.0
    try:
        if data.document_id:
            own_start = time.perf_counter()
            document = await asyncio.to_thread(
                get_document_by_id,
                data.document_id,
                current_user_id,
            )
            ownership_ms = (time.perf_counter() - own_start) * 1000
            if not document:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Document not found or access denied",
                )

        result = await generate_quiz(
            document_id=data.document_id,
            topic=data.topic,
            num_questions=data.num_questions,
            difficulty=data.difficulty,
            user_id=current_user_id,
        )

        return QuizResponse(quiz=result["quiz"])

    except HTTPException:
        raise
    except TimeoutError as e:
        raise HTTPException(status_code=status.HTTP_504_GATEWAY_TIMEOUT, detail=str(e))
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        logger.warning("quiz.generate_failed | error_type=%s", type(e).__name__)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Quiz generation failed. Please try again.",
        )
    finally:
        logger.info(
            "quiz.generate_timing | ownership_ms=%.1f | total_ms=%.1f | has_doc=%s | num_questions=%d",
            ownership_ms,
            (time.perf_counter() - start_time) * 1000,
            bool(data.document_id),
            data.num_questions,
        )
