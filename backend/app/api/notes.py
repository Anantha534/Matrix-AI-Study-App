from typing import Optional
from fastapi import APIRouter, HTTPException, status

from app.dependencies.auth_dependency import CurrentUserId
from app.models.notes_models import NotesRequest, NotesResponse
from app.services.ai_service import generate_notes

router = APIRouter(prefix="/notes", tags=["Notes"])


@router.post(
    "/generate",
    response_model=NotesResponse,
    status_code=status.HTTP_200_OK,
)
async def generate_notes_endpoint(
    data: NotesRequest,
    current_user_id: CurrentUserId,
):
    try:
        result = generate_notes(
            document_id=data.document_id,
            topic=data.topic,
            user_id=current_user_id,
        )

        return NotesResponse(
            summary=result["summary"],
            flashcards=result["flashcards"],
        )

    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Notes generation failed: {str(e)}",
        )
