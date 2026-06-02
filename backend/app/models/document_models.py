from pydantic import BaseModel
from datetime import datetime


class DocumentResponse(BaseModel):

    id: str
    user_id: str
    filename: str
    document_id: str
    uploaded_at: datetime


class DocumentListResponse(BaseModel):

    documents: list[DocumentResponse]
    count: int


class DeleteDocumentResponse(BaseModel):

    message: str
    document_id: str