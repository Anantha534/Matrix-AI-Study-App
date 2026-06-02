import unittest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


class RootEndpointTests(unittest.TestCase):

    def test_root(self):
        resp = client.get("/")
        self.assertEqual(resp.status_code, 200)
        data = resp.json()
        self.assertEqual(data.get("app"), "Matrix AI Study App")
        self.assertIn("docs", data)


if __name__ == "__main__":
    unittest.main()
