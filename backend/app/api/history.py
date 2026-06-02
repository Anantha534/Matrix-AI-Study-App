import logging
from fastapi import APIRouter, HTTPException, status, Query
from typing import Optional

from app.dependencies.auth_dependency import CurrentUserId
from app.services.chat_history_service import (
    get_user_chat_history,
    get_document_chat_history,
)

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/history", tags=["Chat History"])


# ── Get All User Chat History ─────────────────────────────────────
@router.get("/", status_code=status.HTTP_200_OK)
async def get_history(
    current_user_id: CurrentUserId,
    limit: int = Query(default=20, ge=1, le=100),
):
    try:
        history = get_user_chat_history(
            user_id= current_user_id,
            limit=   limit,
        )
        return {
            "history": history,
            "count":   len(history),
        }
    except Exception as e:
        logger.exception("Failed to fetch chat history")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch history: {str(e)}",
        )


# ── Get Document-Specific Chat History ───────────────────────────
@router.get("/{document_id}", status_code=status.HTTP_200_OK)
async def get_document_history(
    document_id:     str,
    current_user_id: CurrentUserId,
    limit: int = Query(default=20, ge=1, le=100),
):
    try:
        history = get_document_chat_history(
            user_id=     current_user_id,
            document_id= document_id,
            limit=        limit,
        )
        return {
            "document_id": document_id,
            "history":     history,
            "count":       len(history),
        }
    except Exception as e:
        logger.exception(f"Failed to fetch document history: {document_id}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch document history: {str(e)}",
        )