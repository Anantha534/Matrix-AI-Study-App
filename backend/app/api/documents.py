import logging
import os

from fastapi import (
    APIRouter,
    HTTPException,
    status,
)

from app.dependencies.auth_dependency import (
    CurrentUserId,
)

from app.models.document_models import (
    DocumentListResponse,
    DeleteDocumentResponse,
)

from app.services.document_service import (
    get_user_documents,
    get_document_by_id,
    delete_document_metadata,
)

from app.services.rag_service import (
    delete_document_chunks,
)

logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/documents",
    tags=["Documents"],
)

UPLOAD_DIR = "uploads"


# ── Get All User Documents ───────────────────────────────────────
@router.get(
    "/",
    response_model=DocumentListResponse,
    status_code=status.HTTP_200_OK,
)
async def get_my_documents(
    current_user_id: CurrentUserId
):

    try:

        documents = get_user_documents(
            current_user_id
        )

        return {

            "documents": documents,

            "count": len(documents),
        }

    except Exception as e:

        logger.exception(
            "Failed to fetch documents"
        )

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch documents: {str(e)}",
        )


# ── Get Single Document ──────────────────────────────────────────
@router.get(
    "/{document_id}",
    response_model=dict,
    status_code=status.HTTP_200_OK,
)
async def get_document(

    document_id: str,

    current_user_id: CurrentUserId,
):

    try:

        document = get_document_by_id(
            document_id=document_id,
            user_id=current_user_id,
        )

        if not document:

            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Document not found",
            )

        return {
            "document": document
        }

    except HTTPException:
        raise

    except Exception as e:

        logger.exception(
            f"Failed to fetch document: {document_id}"
        )

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch document: {str(e)}",
        )


# ── Delete Document ──────────────────────────────────────────────
@router.delete(
    "/{document_id}",
    response_model=DeleteDocumentResponse,
    status_code=status.HTTP_200_OK,
)
async def delete_document(

    document_id: str,

    current_user_id: CurrentUserId,
):

    try:

        # ── Verify Ownership + Delete Metadata ──
        delete_document_metadata(
            document_id=document_id,
            user_id=current_user_id,
        )

        # ── Delete Vector Chunks ────────────────
        delete_document_chunks(
            document_id
        )

        # ── Delete PDF From Disk ────────────────
        file_path = os.path.join(
            UPLOAD_DIR,
            f"{document_id}.pdf"
        )

        if os.path.exists(file_path):

            try:

                os.remove(file_path)

                logger.info(
                    f"Deleted file from disk: {file_path}"
                )

            except OSError as e:

                logger.warning(
                    f"Failed to delete file: {e}"
                )

        logger.info(
            f"Document fully deleted: {document_id}"
        )

        return {

            "message": "Document deleted successfully",

            "document_id": document_id,
        }

    except ValueError as e:

        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e),
        )

    except HTTPException:
        raise

    except Exception as e:

        logger.exception(
            f"Failed to delete document: {document_id}"
        )

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to delete document: {str(e)}",
        )