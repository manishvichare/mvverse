"""End-to-end comment moderation test using a temporary SQLite database."""
import json
import os
import socket
import sqlite3
import subprocess
import sys
import sysconfig
import tempfile
import time
import unittest
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

from jose import jwt


class BlogCommentsTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temp = tempfile.TemporaryDirectory()
        db_path = Path(cls.temp.name) / "test.db"
        cls.env = {**os.environ, "DATABASE_URL": f"sqlite:///{db_path.as_posix()}",
                   "SECRET_KEY": "local-test-only-secret", "STORAGE_DRIVER": "supabase"}
        backend = Path(__file__).resolve().parents[1]
        cls.env["PYTHONPATH"] = os.pathsep.join([str(backend), sysconfig.get_path("purelib")])
        subprocess.run([sys.executable, "-m", "alembic", "upgrade", "head"],
                       cwd=backend, env=cls.env, check=True, capture_output=True)
        with sqlite3.connect(db_path) as db:
            db.execute("INSERT INTO blogs (id, title, slug, content, is_published) VALUES (1, 'Test blog', 'test-blog', 'Text', 1)")
            db.execute("INSERT INTO blogs (id, title, slug, content, is_published) VALUES (2, 'Draft', 'draft', 'Text', 0)")
            db.execute("INSERT INTO users (id, email, hashed_password) VALUES (1, 'test@example.com', 'unused')")
        db.close()
        with socket.socket() as sock:
            sock.bind(("127.0.0.1", 0))
            port = sock.getsockname()[1]
        cls.base = f"http://127.0.0.1:{port}"
        cls.server = subprocess.Popen(
            [sys._base_executable, "-m", "uvicorn", "app.main:app", "--host", "127.0.0.1", "--port", str(port)],
            cwd=backend, env=cls.env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
        )
        for _ in range(100):
            try:
                with urlopen(cls.base + "/api/health", timeout=1):
                    return
            except (URLError, OSError):
                if cls.server.poll() is not None:
                    break
                time.sleep(.1)
        cls.server.terminate()
        cls.server.wait()
        cls.temp.cleanup()
        raise RuntimeError("Test server failed to start")

    @classmethod
    def tearDownClass(cls):
        cls.server.terminate()
        cls.server.wait(timeout=10)
        cls.temp.cleanup()

    def call(self, method, path, data=None, admin=False):
        headers = {"Content-Type": "application/json"}
        if admin:
            headers["Authorization"] = "Bearer " + jwt.encode(
                {"sub": "1"}, self.env["SECRET_KEY"], algorithm="HS256"
            )
        req = Request(self.base + path, method=method, headers=headers,
                      data=json.dumps(data).encode() if data is not None else None)
        try:
            response = urlopen(req, timeout=5)
        except HTTPError as exc:
            response = exc
        with response:
            body = response.read()
            return response.status, json.loads(body) if body else None

    def test_review_flow(self):
        path = "/api/blogs/test-blog/comments"
        self.assertEqual(self.call("GET", path), (200, []))
        self.assertEqual(self.call("POST", "/api/blogs/draft/comments", {"name": "A", "text": "Hi"})[0], 404)
        self.assertEqual(self.call("POST", path, {"name": "A", "text": "   "})[0], 422)
        code, comment = self.call("POST", path, {"name": "Reader", "text": "Helpful article"})
        self.assertEqual(code, 201)
        self.assertEqual(self.call("GET", path), (200, []))
        self.assertIn(self.call("GET", "/api/admin/comments")[0], (401, 403))
        self.assertEqual(self.call("GET", "/api/admin/comments", admin=True)[1][0]["id"], comment["id"])
        admin_path = f"/api/admin/comments/{comment['id']}"
        self.assertEqual(self.call("PUT", admin_path, {"approved": True}, admin=True)[0], 200)
        self.assertEqual(self.call("GET", path)[1][0]["text"], "Helpful article")
        self.assertEqual(self.call("DELETE", admin_path, admin=True)[0], 204)
        self.assertEqual(self.call("GET", path), (200, []))


if __name__ == "__main__":
    unittest.main()
