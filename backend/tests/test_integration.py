import unittest
from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock, patch

from fastapi.testclient import TestClient

from app.main import app
from app.dependencies.auth_dependency import get_current_user_id
from app.models.auth_models import UserResponse

client = TestClient(app)


class BackendIntegrationTests(unittest.TestCase):

    def test_root_endpoint(self):
        response = client.get('/')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()['app'], 'Matrix AI Study App')

    def test_health_endpoint(self):
        response = client.get('/api/v1/test/health')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()['status'], 'ok')

    def test_db_endpoint_success(self):
        mock_table = MagicMock()
        mock_table.select.return_value = mock_table
        mock_table.limit.return_value = mock_table
        mock_table.execute.return_value = SimpleNamespace(data=[{'id': 'user-id'}])
        mock_supabase = MagicMock()
        mock_supabase.table.return_value = mock_table

        with patch('app.api.test.supabase', mock_supabase):
            response = client.get('/api/v1/test/db')

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()['status'], 'success')

    def test_db_endpoint_failure(self):
        mock_table = MagicMock()
        mock_table.select.return_value = mock_table
        mock_table.limit.return_value = mock_table
        mock_table.execute.side_effect = Exception('connection failed')
        mock_supabase = MagicMock()
        mock_supabase.table.return_value = mock_table

        with patch('app.api.test.supabase', mock_supabase):
            response = client.get('/api/v1/test/db')

        self.assertEqual(response.status_code, 500)
        self.assertIn('Supabase connection failed', response.json()['detail'])

    @patch('app.api.auth.signup_user', new_callable=AsyncMock)
    def test_signup_route(self, mock_signup_user):
        mock_signup_user.return_value = UserResponse(
            id='user-123',
            name='Test User',
            email='test@example.com',
            token='dummy-token',
        )

        response = client.post(
            '/api/v1/auth/signup',
            json={
                'name': 'Test User',
                'email': 'test@example.com',
                'password': 'Secret123',
            },
        )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.json()['email'], 'test@example.com')
        self.assertEqual(response.json()['token'], 'dummy-token')

    @patch('app.api.auth.login_user', new_callable=AsyncMock)
    def test_login_route(self, mock_login_user):
        mock_login_user.return_value = UserResponse(
            id='user-123',
            name='Test User',
            email='test@example.com',
            token='dummy-token',
        )

        response = client.post(
            '/api/v1/auth/login',
            json={
                'email': 'test@example.com',
                'password': 'Secret123',
            },
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()['token'], 'dummy-token')

    @patch('app.api.notes.generate_notes', new_callable=AsyncMock)
    def test_generate_notes_route(self, mock_generate_notes):
        mock_generate_notes.return_value = {
            'summary': 'Newton introduced three laws of motion.',
            'flashcards': ['Q: SI unit of force? | A: Newton (N).'],
        }
        app.dependency_overrides[get_current_user_id] = lambda: 'user-123'
        try:
            response = client.post(
                '/api/v1/notes/generate',
                json={'topic': 'Laws of Motion'},
            )
        finally:
            app.dependency_overrides.clear()

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()['summary'], 'Newton introduced three laws of motion.')
        self.assertEqual(len(response.json()['flashcards']), 1)

    @patch('app.api.quiz.generate_quiz', new_callable=AsyncMock)
    def test_generate_quiz_route(self, mock_generate_quiz):
        mock_generate_quiz.return_value = {
            'quiz': [
                {
                    'question': 'What is the SI unit of force?',
                    'options': ['Joule', 'Newton', 'Pascal', 'Watt'],
                    'answer': 'Newton',
                }
            ]
        }
        app.dependency_overrides[get_current_user_id] = lambda: 'user-123'
        try:
            response = client.post(
                '/api/v1/quiz/generate',
                json={'topic': 'Physics Basics', 'num_questions': 1, 'difficulty': 'easy'},
            )
        finally:
            app.dependency_overrides.clear()

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()['quiz'][0]['answer'], 'Newton')

    def test_save_document_metadata_retries_without_missing_optional_columns(self):
        from app.services.document_service import save_document_metadata

        calls = []

        class _MockTable:
            def insert(self, payload):
                calls.append(dict(payload))
                self._payload = payload
                return self

            def execute(self):
                if 'file_size' in self._payload:
                    raise Exception(
                        "{'message': \"Could not find the 'file_size' column of 'documents' in the schema cache\", 'code': 'PGRST204'}"
                    )
                if 'total_pages' in self._payload:
                    raise Exception(
                        "{'message': \"Could not find the 'total_pages' column of 'documents' in the schema cache\", 'code': 'PGRST204'}"
                    )
                return SimpleNamespace(data=[dict(self._payload)])

        mock_supabase = MagicMock()
        mock_supabase.table.return_value = _MockTable()

        with patch('app.services.document_service.supabase', mock_supabase):
            saved = save_document_metadata(
                user_id='user-123',
                filename='notes.pdf',
                document_id='doc-1',
                file_size=1.2,
                total_pages=10,
                total_chunks=25,
            )

        self.assertEqual(len(calls), 3)
        self.assertNotIn('file_size', saved)
        self.assertNotIn('total_pages', saved)
        self.assertEqual(saved['total_chunks'], 25)
