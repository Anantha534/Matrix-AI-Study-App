from pydantic import BaseModel
from typing import Optional


class NotesRequest(BaseModel):
    document_id: Optional[str] = None
    topic: Optional[str] = None


class NotesResponse(BaseModel):
    summary: str
    flashcards: list[str]
