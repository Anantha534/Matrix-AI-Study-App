from pydantic import BaseModel
from datetime import datetime
from typing import Optional


class DocumentResponse(BaseModel):

    id: str | int
    user_id: str
    filename: str
    document_id: str
    file_size: Optional[float] = None
    total_pages: Optional[int] = None
    total_chunks: Optional[int] = None
    uploaded_at: datetime


class DocumentListResponse(BaseModel):

    documents: list[DocumentResponse]
    count: int


class DeleteDocumentResponse(BaseModel):

    message: str
    document_id: str