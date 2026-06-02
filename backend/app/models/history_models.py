from pydantic import BaseModel
from datetime import datetime


class ChatHistoryItem(BaseModel):

    id: str
    user_id: str
    document_id: str | None
    question: str
    answer: str
    created_at: datetime


class ChatHistoryResponse(BaseModel):

    history: list[ChatHistoryItem]
    count: int


class DocumentChatHistoryResponse(BaseModel):

    document_id: str
    history: list[ChatHistoryItem]
    count: int