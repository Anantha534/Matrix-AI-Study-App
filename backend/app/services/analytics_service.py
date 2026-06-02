import logging
from app.services.document_service import get_user_documents
from app.services.chat_history_service import get_user_chat_history

logger = logging.getLogger(__name__)


def get_user_analytics(user_id: str) -> dict:
    documents = get_user_documents(user_id)
    history = get_user_chat_history(user_id, limit=1000)

    total_documents = len(documents)
    total_chats = len(history)
    total_pages = sum(int(doc.get("total_pages") or 0) for doc in documents)
    total_chunks = sum(int(doc.get("total_chunks") or 0) for doc in documents)
    average_questions = round(total_chats / total_documents, 2) if total_documents else 0.0
    last_chat_at = history[0]["created_at"] if history else None

    logger.info(
        "Computed user analytics",
        extra={
            "user_id": user_id,
            "total_documents": total_documents,
            "total_chats": total_chats,
        },
    )

    return {
        "total_documents": total_documents,
        "total_chats": total_chats,
        "total_pages": total_pages,
        "total_chunks": total_chunks,
        "average_questions_per_document": average_questions,
        "last_chat_at": last_chat_at,
    }
