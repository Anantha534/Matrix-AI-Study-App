import logging
import time
from typing import Optional
from fastapi import APIRouter, HTTPException, status
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

from app.dependencies.auth_dependency import CurrentUserId
from app.services.ai_service import ask_ai, stream_ai_response
from app.services.chat_history_service import save_chat_message
from app.services.document_service import get_document_by_id

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/chat", tags=["Chat AI"])


# ── Models ────────────────────────────────────────────────────────
class QuestionRequest(BaseModel):
    question:    str           = Field(..., min_length=3, max_length=2000)
    document_id: Optional[str] = None


class QuestionResponse(BaseModel):
    answer:        str
    sources_found: int


# ── Ownership Guard ───────────────────────────────────────────────
def _verify_document_ownership(document_id: str, user_id: str) -> None:
    document = get_document_by_id(
        document_id= document_id,
        user_id=     user_id,
    )
    if not document:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Document not found or access denied",
        )


# ── Standard Ask ──────────────────────────────────────────────────
@router.post("/ask", response_model=QuestionResponse, status_code=status.HTTP_200_OK)
async def ask_question(
    data:            QuestionRequest,
    current_user_id: CurrentUserId,
):
    start_time = time.perf_counter()
    try:
        # 1. Ownership check
        if data.document_id:
            _verify_document_ownership(data.document_id, current_user_id)

        # 2. Generate AI response
        result = await ask_ai(
            question=    data.question,
            document_id= data.document_id,
            user_id=     current_user_id,
        )

        # 3. Save history (non-fatal)
        try:
            save_chat_message(
                user_id=     current_user_id,
                document_id= data.document_id,
                question=    data.question,
                answer=      result["answer"],
            )
        except Exception as history_err:
            logger.warning(f"Chat history save failed: {history_err}")

        return QuestionResponse(
            answer=        result["answer"],
            sources_found= result["sources_found"],
        )
    except HTTPException:
        raise
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except RuntimeError as e:
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail=str(e))
    except Exception as e:
        logger.exception("Unexpected error in ask_question")
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))
    finally:
        duration = time.perf_counter() - start_time
        logger.info("/ask request completed in %.2fs | document_id=%s | user_id=%s", duration, data.document_id, current_user_id)


# ── Streaming Ask ─────────────────────────────────────────────────
@router.post("/ask/stream", status_code=status.HTTP_200_OK)
async def stream_question(
    data:            QuestionRequest,
    current_user_id: CurrentUserId,
):
    try:
        # 1. Ownership check
        if data.document_id:
            _verify_document_ownership(data.document_id, current_user_id)

        # 2. Return SSE stream
        async def generate():
            full_answer = []
            async for chunk in stream_ai_response(
                question=    data.question,
                document_id= data.document_id,
                user_id=     current_user_id,
            ):
                full_answer.append(chunk)
                yield f"data: {chunk}\n\n"

            # 3. Save history after stream completes (non-fatal)
            try:
                save_chat_message(
                    user_id=     current_user_id,
                    document_id= data.document_id,
                    question=    data.question,
                    answer=      "".join(full_answer),
                )
            except Exception as history_err:
                logger.warning(f"Stream history save failed: {history_err}")

        return StreamingResponse(
            generate(),
            media_type="text/event-stream",
            headers={
                "Cache-Control":               "no-cache",
                "X-Accel-Buffering":           "no",
                "Access-Control-Allow-Origin": "*",
            },
        )

    except HTTPException:
        raise
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        logger.exception("Unexpected error in stream_question")
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))