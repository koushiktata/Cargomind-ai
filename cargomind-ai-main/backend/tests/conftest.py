import asyncio
import os
import sys
import tempfile
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
# Set before the app is imported, so tests never touch a real database
os.environ["DATABASE_URL"] = f"sqlite+aiosqlite:///{tempfile.mkdtemp()}/test.db"
os.environ["SECRET_KEY"] = "test-only-secret-key-that-is-long-enough"
os.environ.pop("CARGOMIND_AGENT_ID", None)

from fastapi.testclient import TestClient  # noqa: E402

import create_user  # noqa: E402
import main  # noqa: E402

PASSWORD = "test-password-123"


@pytest.fixture(scope="session")
def client():
    asyncio.run(create_user.create("tester", PASSWORD))
    with TestClient(main.app) as test_client:
        yield test_client


@pytest.fixture(scope="session")
def auth(client):
    response = client.post("/api/v1/auth/login", json={"username": "tester", "password": PASSWORD})
    return {"Authorization": f"Bearer {response.json()['token']}"}
