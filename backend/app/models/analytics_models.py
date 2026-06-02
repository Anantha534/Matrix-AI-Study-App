from pydantic import BaseModel
from typing import Optional


class AnalyticsResponse(BaseModel):
    total_documents: int
    total_chats: int
    total_pages: int
    total_chunks: int
    average_questions_per_document: float
    last_chat_at: Optional[str] = None
