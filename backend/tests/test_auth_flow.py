import copy
import unittest
from types import SimpleNamespace
from unittest.mock import patch

from fastapi.testclient import TestClient

from app.main import app
from app.services.jwt_service import (
    create_password_reset_token,
    verify_access_token,
)
from app.utils.helpers import password_fingerprint

client = TestClient(app)


class _InMemoryTable:
    def __init__(self, rows: list[dict]):
        self._rows = rows
        self._op = None
        self._payload = None
        self._filters: list[tuple[str, object]] = []
        self._limit = None

    def select(self, *_args):
        self._op = "select"
        return self

    def insert(self, payload: dict):
        self._op = "insert"
        self._payload = copy.deepcopy(payload)
        return self

    def update(self, payload: dict):
        self._op = "update"
        self._payload = copy.deepcopy(payload)
        return self

    def eq(self, key: str, value):
        self._filters.append((key, value))
        return self

    def limit(self, n: int):
        self._limit = n
        return self

    def _matches(self, row: dict) -> bool:
        return all(row.get(k) == v for k, v in self._filters)

    def execute(self):
        if self._op == "insert":
            for row in self._rows:
                if row.get("email") == self._payload.get("email"):
                    raise Exception("duplicate key value violates unique constraint")
            self._rows.append(self._payload)
            return SimpleNamespace(data=[copy.deepcopy(self._payload)])

        if self._op == "select":
            matched = [copy.deepcopy(r) for r in self._rows if self._matches(r)]
            if self._limit is not None:
                matched = matched[: self._limit]
            return SimpleNamespace(data=matched)

        if self._op == "update":
            updated = []
            for row in self._rows:
                if self._matches(row):
                    row.update(self._payload)
                    updated.append(copy.deepcopy(row))
            return SimpleNamespace(data=updated)

        raise RuntimeError(f"Unsupported operation: {self._op}")


class _InMemorySupabase:
    def __init__(self):
        self.users: list[dict] = []

    def table(self, name: str):
        if name != "users":
            raise ValueError(f"Unexpected table: {name}")
        return _InMemoryTable(self.users)


class AuthFlowEndToEndTests(unittest.TestCase):
    def setUp(self):
        self.db = _InMemorySupabase()
        self.db_patcher = patch("app.services.auth_services.supabase", self.db)
        self.db_patcher.start()

    def tearDown(self):
        self.db_patcher.stop()

    def _signup(self, name="Alex Rivera", email="Alex@Example.com", password="Password1"):
        return client.post(
            "/api/v1/auth/signup",
            json={"name": name, "email": email, "password": password},
        )

    def _login(self, email="alex@example.com", password="Password1"):
        return client.post(
            "/api/v1/auth/login",
            json={"email": email, "password": password},
        )

    def test_signup_login_me_and_duplicate_account(self):
        # 1. Signup normalizes email and hashes password
        signup_resp = self._signup(email="Alex@Example.com", password="Password1")
        self.assertEqual(signup_resp.status_code, 201, signup_resp.text)
        signup_data = signup_resp.json()
        self.assertEqual(signup_data["email"], "alex@example.com")
        self.assertTrue(signup_data["token"])
        self.assertNotEqual(self.db.users[0]["password"], "Password1")

        # 2. Duplicate signup (case-insensitive) returns 409 Conflict
        dup_resp = self._signup(email="alex@example.com", password="Password2")
        self.assertEqual(dup_resp.status_code, 409)
        self.assertIn("already exists", dup_resp.json()["detail"].lower())

        # 3. Invalid password login returns 401
        bad_pw_resp = self._login(email="alex@example.com", password="WrongPassword1")
        self.assertEqual(bad_pw_resp.status_code, 401)
        self.assertEqual(bad_pw_resp.json()["detail"], "Invalid email or password")

        # 4. Nonexistent email login returns identical 401 message
        missing_resp = self._login(email="nobody@example.com", password="Password1")
        self.assertEqual(missing_resp.status_code, 401)
        self.assertEqual(missing_resp.json()["detail"], "Invalid email or password")

        # 5. Valid login works with mixed-case email
        login_resp = self._login(email="ALEX@example.com", password="Password1")
        self.assertEqual(login_resp.status_code, 200)
        token = login_resp.json()["token"]

        # 6. /auth/me persists and verifies session
        me_resp = client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {token}"})
        self.assertEqual(me_resp.status_code, 200)
        self.assertEqual(me_resp.json()["email"], "alex@example.com")

        # 7. Missing token rejected
        unauth_resp = client.get("/api/v1/auth/me")
        self.assertEqual(unauth_resp.status_code, 401)

    def test_validation_rules(self):
        # Weak password rejected
        weak_resp = self._signup(password="weakpass")
        self.assertEqual(weak_resp.status_code, 422)

        # Password > 72 bytes rejected cleanly instead of bcrypt 500
        long_resp = self._signup(password="A1" + ("x" * 75))
        self.assertEqual(long_resp.status_code, 422)

    def test_reset_token_cannot_be_used_as_access_token(self):
        self._signup()
        user = self.db.users[0]
        reset_token = create_password_reset_token(
            user["id"],
            password_fingerprint(user["password"]),
        )
        self.assertIsNone(verify_access_token(reset_token))
        me_resp = client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {reset_token}"})
        self.assertEqual(me_resp.status_code, 401)

    def test_forgot_verify_and_reset_password_single_use(self):
        self._signup(email="student@example.com", password="OldPassword1")

        # Unknown email returns generic message without token
        unknown_resp = client.post(
            "/api/v1/auth/forgot-password",
            json={"email": "unknown@example.com"},
        )
        self.assertEqual(unknown_resp.status_code, 200)
        self.assertIsNone(unknown_resp.json().get("dev_reset_token"))

        # Existing email in dev mode returns dev_reset_token
        with patch("app.services.auth_services.is_smtp_configured", return_value=False), \
             patch("app.services.auth_services.APP_ENV", "development"):
            forgot_resp = client.post(
                "/api/v1/auth/forgot-password",
                json={"email": "STUDENT@example.com"},
            )
        self.assertEqual(forgot_resp.status_code, 200)
        reset_token = forgot_resp.json()["dev_reset_token"]
        self.assertTrue(reset_token)
        self.assertIn("reset-password?token=", forgot_resp.json()["dev_reset_url"])

        # Production mode never leaks dev_reset_token
        with patch("app.services.auth_services.is_smtp_configured", return_value=False), \
             patch("app.services.auth_services.APP_ENV", "production"):
            prod_resp = client.post(
                "/api/v1/auth/forgot-password",
                json={"email": "student@example.com"},
            )
        self.assertEqual(prod_resp.status_code, 200)
        self.assertIsNone(prod_resp.json().get("dev_reset_token"))

        # Verify reset token returns valid + masked email
        verify_resp = client.post(
            "/api/v1/auth/verify-reset-token",
            json={"token": reset_token},
        )
        self.assertEqual(verify_resp.status_code, 200)
        self.assertTrue(verify_resp.json()["valid"])
        self.assertEqual(verify_resp.json()["masked_email"], "s*****t@example.com")

        # Reject reusing the exact same password
        same_resp = client.post(
            "/api/v1/auth/reset-password",
            json={"token": reset_token, "new_password": "OldPassword1"},
        )
        self.assertEqual(same_resp.status_code, 400)

        # Reject weak password
        weak_resp = client.post(
            "/api/v1/auth/reset-password",
            json={"token": reset_token, "new_password": "short"},
        )
        self.assertEqual(weak_resp.status_code, 422)

        # Valid password reset succeeds
        reset_resp = client.post(
            "/api/v1/auth/reset-password",
            json={"token": reset_token, "new_password": "NewPassword2"},
        )
        self.assertEqual(reset_resp.status_code, 200)

        # Old password no longer works; new password succeeds
        self.assertEqual(self._login("student@example.com", "OldPassword1").status_code, 401)
        self.assertEqual(self._login("student@example.com", "NewPassword2").status_code, 200)

        # Token is invalidated immediately after use (single-use)
        reuse_resp = client.post(
            "/api/v1/auth/reset-password",
            json={"token": reset_token, "new_password": "AnotherPassword3"},
        )
        self.assertEqual(reuse_resp.status_code, 400)
        self.assertIn("already been used", reuse_resp.json()["detail"].lower())

        # Expired token is rejected
        user = self.db.users[0]
        expired_token = create_password_reset_token(
            user["id"],
            password_fingerprint(user["password"]),
            expire_minutes=-1,
        )
        expired_resp = client.post(
            "/api/v1/auth/verify-reset-token",
            json={"token": expired_token},
        )
        self.assertEqual(expired_resp.status_code, 400)

    def test_forgot_password_with_smtp_does_not_leak_token(self):
        self._signup(email="smtpuser@example.com", password="Password1")
        with patch("app.services.auth_services.is_smtp_configured", return_value=True), \
             patch("app.services.auth_services.send_password_reset_email", return_value=True) as mock_send:
            resp = client.post(
                "/api/v1/auth/forgot-password",
                json={"email": "smtpuser@example.com"},
            )
        self.assertEqual(resp.status_code, 200)
        self.assertTrue(resp.json()["email_sent"])
        self.assertIsNone(resp.json().get("dev_reset_token"))
        mock_send.assert_called_once()

    def test_database_connection_error_returns_503(self):
        class _BrokenDB:
            def table(self, _name):
                class _BrokenTable:
                    def select(self, *_a): return self
                    def eq(self, *_a): return self
                    def limit(self, *_a): return self
                    def execute(self):
                        raise Exception("[Errno 11001] getaddrinfo failed")
                return _BrokenTable()

        with patch("app.services.auth_services.supabase", _BrokenDB()):
            resp = self._login(email="a@b.com", password="Password1")
        self.assertEqual(resp.status_code, 503)
        self.assertIn("database", resp.json()["detail"].lower())

    def test_supabase_diagnostics_dns_failure(self):
        import socket
        with patch("app.db.supabase.socket.getaddrinfo", side_effect=socket.gaierror(11001, "getaddrinfo failed")):
            resp = client.get("/api/v1/test/db/diagnostics")
        self.assertEqual(resp.status_code, 503)
        detail = resp.json()["detail"]
        self.assertFalse(detail["connected"])
        self.assertFalse(detail["dns_resolved"])
        self.assertEqual(detail["error_type"], "dns_resolution_failed")
        self.assertNotIn("dummy", str(detail))


if __name__ == "__main__":
    unittest.main()
