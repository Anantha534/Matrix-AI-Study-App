import logging
from datetime import datetime, timezone
from typing import Optional

from app.db.supabase import supabase

logger = logging.getLogger(__name__)


# ── Save Document Metadata ────────────────────────────────────────
def save_document_metadata(
    user_id:      str,
    filename:     str,
    document_id:  str,
    file_size:    Optional[float] = None,
    total_pages:  Optional[int]   = None,
    total_chunks: Optional[int]   = None,
) -> dict:

    payload = {
        "user_id":     user_id,
        "filename":    filename.strip(),
        "document_id": document_id,
        "uploaded_at": datetime.now(timezone.utc).isoformat(),
    }
    if file_size is not None:
        payload["file_size"] = file_size
    if total_pages is not None:
        payload["total_pages"] = total_pages
    if total_chunks is not None:
        payload["total_chunks"] = total_chunks

    response = supabase.table("documents").insert(payload).execute()

    if not response.data:
        raise RuntimeError("Failed to save document metadata")

    logger.info(f"Document metadata saved: {document_id}")
    return response.data[0]


# ── Get User Documents ────────────────────────────────────────────
def get_user_documents(user_id: str) -> list:
    response = supabase.table("documents") \
        .select("*") \
        .eq("user_id", user_id) \
        .order("uploaded_at", desc=True) \
        .execute()
    return response.data or []


# ── Get Single Document ───────────────────────────────────────────
def get_document_by_id(document_id: str, user_id: str) -> Optional[dict]:
    response = supabase.table("documents") \
        .select("*") \
        .eq("document_id", document_id) \
        .eq("user_id", user_id) \
        .limit(1) \
        .execute()
    if not response.data:
        return None
    return response.data[0]


# ── Delete Document Metadata ──────────────────────────────────────
def delete_document_metadata(document_id: str, user_id: str) -> None:
    existing = get_document_by_id(document_id, user_id)
    if not existing:
        raise ValueError("Document not found or access denied")

    supabase.table("documents") \
        .delete() \
        .eq("document_id", document_id) \
        .eq("user_id", user_id) \
        .execute()

    logger.info(f"Deleted document metadata: {document_id}")