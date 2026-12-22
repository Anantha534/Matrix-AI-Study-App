import os
import uuid
import logging
from fastapi import APIRouter, UploadFile, File, HTTPException, status, Depends

from app.dependencies.auth_dependency import CurrentUserId
from app.services.document_service import save_document_metadata
from app.services.pdf_service import extract_text_from_pdf, get_pdf_metadata
from app.services.rag_service import chunk_text, store_document_chunks

logger = logging.getLogger(__name__)
router = APIRouter()

UPLOAD_DIR = "uploads"


# ── Upload PDF and index it for RAG ───────────────────────────────────
@router.post("/upload/pdf")
async def upload_pdf(
    current_user_id: CurrentUserId,
    file: UploadFile = File(...),
):

    try:
        os.makedirs(UPLOAD_DIR, exist_ok=True)

        document_id = str(uuid.uuid4())
        filename = file.filename or f"{document_id}.pdf"
        file_path = os.path.join(UPLOAD_DIR, f"{document_id}.pdf")

        logger.info("📄 Received upload for user=%s file=%s", current_user_id, filename)

        content = await file.read()
        with open(file_path, "wb") as pdf_file:
            pdf_file.write(content)

        pdf_text = extract_text_from_pdf(file_path)
        metadata = get_pdf_metadata(file_path)

        chunks = chunk_text(pdf_text)
        stored_chunks = store_document_chunks(
            chunks=chunks,
            document_id=document_id,
            metadata={"user_id": current_user_id},
        )

        save_document_metadata(
            user_id=current_user_id,
            filename=filename,
            document_id=document_id,
            file_size=metadata.get("size_mb"),
            total_pages=metadata.get("total_pages"),
            total_chunks=stored_chunks,
        )

        return {
            "success": True,
            "document_id": document_id,
            "filename": filename,
            "total_pages": metadata.get("total_pages"),
            "total_chunks": stored_chunks,
        }

    except Exception as e:
        logger.exception("❌ Upload failed")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )
