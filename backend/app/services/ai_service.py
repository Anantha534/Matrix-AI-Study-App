import json
import logging
import time
from typing import Optional, AsyncGenerator

import google.generativeai as genai

from app.core.config import GEMINI_API_KEY
from app.services.rag_service import retrieve_relevant_chunks

logger = logging.getLogger(__name__)

# Configure Gemini
genai.configure(api_key=GEMINI_API_KEY)

# Load models
gemini_models = [
    "gemini-2.5-flash",
    "gemini-2.0-flash",
]
MODELS = {
    model_name: genai.GenerativeModel(model_name)
    for model_name in gemini_models
}

TEMPERATURE = 0.3
MAX_TOKENS = 800


def _is_quota_error(exception: Exception) -> bool:
    message = str(exception).lower()
    return "quota" in message or "rate limit" in message or "429" in message


async def _generate_with_fallback(prompt: str):
    last_exception = None

    for model_name in gemini_models:
        model = MODELS[model_name]
        try:
            logger.info("Generating content with Gemini model %s", model_name)
            return await model.generate_content_async(
                prompt,
                generation_config={
                    "temperature": TEMPERATURE,
                    "max_output_tokens": MAX_TOKENS,
                },
                request_options={
                    "timeout": 120,
                },
            )
        except Exception as e:
            last_exception = e
            if _is_quota_error(e) and model_name != gemini_models[-1]:
                logger.warning(
                    "Quota hit for model %s, falling back to next model: %s",
                    model_name,
                    gemini_models[gemini_models.index(model_name) + 1],
                )
                continue
            raise

    raise last_exception


def build_prompt(question: str, context_chunks: list[str]) -> str:

    if context_chunks:
        context = "\n\n".join(context_chunks)
        return f"""
You are Matrix AI — an intelligent study assistant.

Use the uploaded document context to answer the user's question. If the answer is clearly present in the documents, rely on that material and cite it mentally.
If the documents do not contain the answer, say that the uploaded document does not contain enough information to answer the question.
Do not invent new details that are not in the provided document or in common knowledge.

CONTEXT:
{context}

QUESTION:
{question}
"""

    return f"""
You are Matrix AI — an intelligent study assistant.

No uploaded document context is available for this question.
Answer the user's question directly using your general knowledge.
If you are unsure, say you are unsure, but provide the best possible answer.

QUESTION:
{question}
"""


async def ask_ai(
    question: str,
    document_id=None,
    user_id=None,
    chat_id=None,
    conversation_id=None,
    **kwargs
):

    try:
        start_time = time.perf_counter()

        # Retrieve relevant PDF chunks
        chunks = retrieve_relevant_chunks(
            query=question,
            document_id=document_id,
            metadata_user_id=user_id,
        )

        # Build AI prompt
        prompt = build_prompt(question, chunks)
        logger.debug("AI prompt: %s", prompt)

        # Generate response asynchronously with fallback for quota limits
        response = await _generate_with_fallback(prompt)

        elapsed = time.perf_counter() - start_time
        logger.info(
            "AI response generated in %.2fs | chunks=%d | user_id=%s",
            elapsed,
            len(chunks),
            user_id,
        )

        return {
            "success":       True,
            "answer":        response.text,
            "sources_found": len(chunks),
        }

    except Exception as e:

        logger.exception("AI generation failed")

        return {
            "success":        False,
            "answer":         f"AI generation failed: {str(e)}",
            "sources_found":  0,
        }

async def stream_ai_response(
    question: str,
    document_id=None,
    user_id=None,
    chat_id=None,
    conversation_id=None,
    **kwargs
) -> AsyncGenerator[str, None]:

    result = await ask_ai(
        question=question,
        document_id=document_id,
        user_id=user_id,
        chat_id=chat_id,
        conversation_id=conversation_id,
        **kwargs,
    )

    yield result.get("answer", "")
