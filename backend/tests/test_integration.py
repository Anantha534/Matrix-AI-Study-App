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
