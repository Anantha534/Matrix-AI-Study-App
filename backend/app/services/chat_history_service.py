import logging
from datetime import datetime, timezone

from app.db.supabase import supabase

logger = logging.getLogger(__name__)


# ── Save Chat Message ────────────────────────────────────────────
def save_chat_message(
    user_id: str,
    document_id: str | None,
    question: str,
    answer: str,
):

    response = supabase.table(
        "chat_history"
    ).insert({

        "user_id": user_id,

        "document_id": document_id,

        "question": question,

        "answer": answer,

        "created_at": datetime.now(
            timezone.utc
        ).isoformat()

    }).execute()

    if not response.data:

        raise RuntimeError(
            "Failed to save chat history"
        )

    logger.info(
        "Chat history saved successfully"
    )

    return response.data[0]


# ── Get User Chat History ────────────────────────────────────────
def get_user_chat_history(
    user_id: str,
    limit: int = 20,
):

    response = supabase.table(
        "chat_history"
    ).select("*").eq(
        "user_id",
        user_id
    ).order(
        "created_at",
        desc=True
    ).limit(
        limit
    ).execute()

    return response.data or []


# ── Get Document Chat History ────────────────────────────────────
def get_document_chat_history(
    user_id: str,
    document_id: str,
    limit: int = 20,
):

    response = supabase.table(
        "chat_history"
    ).select("*").eq(
        "user_id",
        user_id
    ).eq(
        "document_id",
        document_id
    ).order(
        "created_at",
        desc=True
    ).limit(
        limit
    ).execute()

    return response.data or []