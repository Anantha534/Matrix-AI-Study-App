from pydantic import BaseModel, Field
from typing import Optional


class QuizRequest(BaseModel):
    document_id: Optional[str] = None
    topic: Optional[str] = None
    num_questions: int = Field(default=5, ge=1, le=10)
    difficulty: str = Field(default="medium")


class QuizQuestion(BaseModel):
    question: str
    options: list[str]
    answer: str


class QuizResponse(BaseModel):
    quiz: list[QuizQuestion]
