import asyncio
import json
import unittest
from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock, patch

from fastapi.testclient import TestClient

from app.dependencies.auth_dependency import get_current_user_id
from app.main import app
from app.services import ai_service, rag_service

client = TestClient(app)


class AIPerformanceAndTimeoutTests(unittest.TestCase):
    def setUp(self):
        with rag_service._query_cache_lock:
            rag_service._query_embedding_cache.clear()
        app.dependency_overrides[get_current_user_id] = lambda: "user-123"

    def tearDown(self):
        app.dependency_overrides.clear()

    def test_query_embedding_cache_avoids_reencoding(self):
        mock_model = MagicMock()
        mock_vec = MagicMock()
        mock_vec.tolist.return_value = [0.1, 0.2, 0.3]
        mock_model.encode.return_value = mock_vec

        with patch.object(rag_service, "get_embedding_model", return_value=mock_model):
            emb1, hit1, _ = rag_service._encode_query_cached("What is   Newton's second law?")
            emb2, hit2, _ = rag_service._encode_query_cached("what is newton's second law?")

        self.assertEqual(emb1, [0.1, 0.2, 0.3])
        self.assertEqual(emb1, emb2)
        self.assertFalse(hit1)
        self.assertTrue(hit2)
        self.assertEqual(mock_model.encode.call_count, 1)

    def test_retrieve_skips_embedding_when_no_matching_doc_chunks(self):
        mock_collection = MagicMock()
        mock_collection.count.return_value = 10
        mock_collection.get.return_value = {"ids": []}

        with patch.object(rag_service, "_get_collection", return_value=mock_collection), \
             patch.object(rag_service, "get_embedding_model") as mock_get_model:
            result = rag_service.retrieve_relevant_chunks(
                query="Explain inertia",
                document_id="doc-empty",
                metadata_user_id="user-123",
            )

        self.assertEqual(result, [])
        mock_get_model.assert_not_called()

    def test_truncate_context_respects_budget(self):
        chunks = ["A" * 2000, "B" * 2000, "C" * 3000]
        truncated = ai_service._truncate_context(chunks, max_chars=4500)
        self.assertLessEqual(len(truncated), 4510)
        self.assertIn("AAAA", truncated)
        self.assertIn("BBBB", truncated)

    def test_gemini_fallback_on_timeout_and_504_mapping(self):
        slow_model = MagicMock()
        slow_model.generate_content_async = AsyncMock(side_effect=asyncio.TimeoutError())

        fast_model = MagicMock()
        fast_model.generate_content_async = AsyncMock(
            return_value=SimpleNamespace(text="Fallback answer")
        )

        def _fake_get_model(name):
            return slow_model if name == "gemini-2.5-flash" else fast_model

        with patch.object(ai_service, "_get_model", side_effect=_fake_get_model):
            res = asyncio.run(
                ai_service._generate_with_fallback("hello", max_output_tokens=100, timeout_seconds=1)
            )
        self.assertEqual(res.text, "Fallback answer")

        # Both models time out -> raises TimeoutError -> API returns 504
        with patch.object(ai_service, "_get_model", return_value=slow_model), \
             patch.object(ai_service, "retrieve_relevant_chunks", return_value=[]):
            resp = client.post("/api/v1/chat/ask", json={"question": "Explain relativity"})
        self.assertEqual(resp.status_code, 504)
        self.assertIn("timed out", resp.json()["detail"].lower())

    def test_chat_uses_background_task_for_history(self):
        with patch("app.api.chat.ask_ai", new_callable=AsyncMock) as mock_ask, \
             patch("app.api.chat._save_history_safe") as mock_save:
            mock_ask.return_value = {"success": True, "answer": "F = ma", "sources_found": 2}
            resp = client.post("/api/v1/chat/ask", json={"question": "What is force?"})

        self.assertEqual(resp.status_code, 200)
        self.assertEqual(resp.json()["answer"], "F = ma")
        self.assertEqual(resp.json()["sources_found"], 2)
        mock_save.assert_called_once()

    def test_notes_and_quiz_realistic_json_and_timeout_504(self):
        notes_payload = {
            "summary": "## Overview\nForce equals mass times acceleration.",
            "flashcards": [
                "Q: SI unit of force? | A: Newton (N)",
                "Q: Formula for force? | A: F = m * a",
            ],
        }
        quiz_payload = {
            "quiz": [
                {
                    "question": "What is the SI unit of force?",
                    "options": ["Joule", "Newton", "Pascal", "Watt"],
                    "answer": "Newton",
                }
            ]
        }

        with patch.object(ai_service, "_load_study_context", return_value=["Force equals mass times acceleration."]), \
             patch.object(ai_service, "_generate_with_fallback", new_callable=AsyncMock) as mock_gen:
            mock_gen.return_value = SimpleNamespace(text=json.dumps(notes_payload))
            notes_res = asyncio.run(ai_service.generate_notes(topic="Forces", user_id="user-123"))
            self.assertEqual(len(notes_res["flashcards"]), 2)
            self.assertTrue(mock_gen.call_args.kwargs.get("json_mode"))

            mock_gen.return_value = SimpleNamespace(text=json.dumps(quiz_payload))
            quiz_res = asyncio.run(
                ai_service.generate_quiz(topic="Forces", num_questions=1, difficulty="easy", user_id="user-123")
            )
            self.assertEqual(quiz_res["quiz"][0]["answer"], "Newton")

        with patch("app.api.notes.generate_notes", new_callable=AsyncMock, side_effect=TimeoutError("timed out")):
            r_notes = client.post("/api/v1/notes/generate", json={"topic": "Forces"})
        self.assertEqual(r_notes.status_code, 504)

        with patch("app.api.quiz.generate_quiz", new_callable=AsyncMock, side_effect=TimeoutError("timed out")):
            r_quiz = client.post("/api/v1/quiz/generate", json={"topic": "Forces", "num_questions": 2})
        self.assertEqual(r_quiz.status_code, 504)


if __name__ == "__main__":
    unittest.main()
