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
    for name, role in (("tester", "admin"), ("inspector", "inspector"), ("viewer", "viewer")):
        asyncio.run(create_user.save(name, role, lambda: PASSWORD))
    with TestClient(main.app) as test_client:
        yield test_client


def sign_in(client, username, password=PASSWORD):
    response = client.post("/api/v1/auth/login", json={"username": username, "password": password})
    return {"Authorization": f"Bearer {response.json()['token']}"}


@pytest.fixture(scope="session")
def auth(client):
    return sign_in(client, "tester")


@pytest.fixture(scope="session")
def inspector(client):
    return sign_in(client, "inspector")


@pytest.fixture(scope="session")
def viewer(client):
    return sign_in(client, "viewer")
