import asyncio
import logging
import time
from typing import Optional
from fastapi import APIRouter, BackgroundTasks, HTTPException, status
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
    question: str = Field(..., min_length=3, max_length=2000)
    document_id: Optional[str] = None


class QuestionResponse(BaseModel):
    answer: str
    sources_found: int


# ── Helpers ───────────────────────────────────────────────────────
async def _verify_document_ownership(document_id: str, user_id: str) -> float:
    start = time.perf_counter()
    document = await asyncio.to_thread(get_document_by_id, document_id, user_id)
    if not document:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Document not found or access denied",
        )
    return (time.perf_counter() - start) * 1000


def _save_history_safe(
    user_id: str,
    document_id: Optional[str],
    question: str,
    answer: str,
) -> None:
    start = time.perf_counter()
    try:
        save_chat_message(
            user_id=user_id,
            document_id=document_id,
            question=question,
            answer=answer,
        )
        logger.info(
            "chat.history_saved | elapsed_ms=%.1f",
            (time.perf_counter() - start) * 1000,
        )
    except Exception as exc:
        logger.warning(
            "chat.history_save_failed | elapsed_ms=%.1f | error_type=%s",
            (time.perf_counter() - start) * 1000,
            type(exc).__name__,
        )


# ── Standard Ask ──────────────────────────────────────────────────
@router.post("/ask", response_model=QuestionResponse, status_code=status.HTTP_200_OK)
async def ask_question(
    data: QuestionRequest,
    background_tasks: BackgroundTasks,
    current_user_id: CurrentUserId,
):
    start_time = time.perf_counter()
    ownership_ms = 0.0
    try:
        if data.document_id:
            ownership_ms = await _verify_document_ownership(data.document_id, current_user_id)

        result = await ask_ai(
            question=data.question,
            document_id=data.document_id,
            user_id=current_user_id,
        )

        # Persist history asynchronously after returning the response
        background_tasks.add_task(
            _save_history_safe,
            current_user_id,
            data.document_id,
            data.question,
            result["answer"],
        )

        return QuestionResponse(
            answer=result["answer"],
            sources_found=result["sources_found"],
        )
    except HTTPException:
        raise
    except TimeoutError as e:
        raise HTTPException(status_code=status.HTTP_504_GATEWAY_TIMEOUT, detail=str(e))
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except RuntimeError as e:
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail=str(e))
    except Exception:
        logger.exception("chat.ask_unexpected_error")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to process your question. Please try again.",
        )
    finally:
        logger.info(
            "chat.ask_timing | ownership_ms=%.1f | total_ms=%.1f | has_doc=%s",
            ownership_ms,
            (time.perf_counter() - start_time) * 1000,
            bool(data.document_id),
        )


# ── Streaming Ask ─────────────────────────────────────────────────
@router.post("/ask/stream", status_code=status.HTTP_200_OK)
async def stream_question(
    data: QuestionRequest,
    current_user_id: CurrentUserId,
):
    try:
        if data.document_id:
            await _verify_document_ownership(data.document_id, current_user_id)

        async def generate():
            full_answer = []
            async for chunk in stream_ai_response(
                question=data.question,
                document_id=data.document_id,
                user_id=current_user_id,
            ):
                full_answer.append(chunk)
                yield f"data: {chunk}\n\n"

            await asyncio.to_thread(
                _save_history_safe,
                current_user_id,
                data.document_id,
                data.question,
                "".join(full_answer),
            )

        return StreamingResponse(
            generate(),
            media_type="text/event-stream",
            headers={
                "Cache-Control": "no-cache",
                "X-Accel-Buffering": "no",
                "Access-Control-Allow-Origin": "*",
            },
        )

    except HTTPException:
        raise
    except TimeoutError as e:
        raise HTTPException(status_code=status.HTTP_504_GATEWAY_TIMEOUT, detail=str(e))
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception:
        logger.exception("chat.stream_unexpected_error")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to stream response. Please try again.",
        )
