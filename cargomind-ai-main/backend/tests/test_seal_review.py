from types import SimpleNamespace

import anthropic
import pytest

from services import seal_review
from test_api import photo


def fake_claude(monkeypatch, stop_reason="end_turn"):
    """Stands in for the Claude service and records what was sent."""
    sent = {}

    class Messages:
        async def parse(self, **kwargs):
            sent.update(kwargs)
            answer = seal_review.Review(verdict="possible_tampering", summary="Seal is cut.", differences=["Cut wire"])
            return SimpleNamespace(stop_reason=stop_reason, parsed_output=answer, model="claude-opus-5-6")

    class Client:
        def __init__(self, **kwargs):
            self.beta = SimpleNamespace(messages=Messages())

        async def __aenter__(self):
            return self

        async def __aexit__(self, *args):
            return False

    monkeypatch.setattr(anthropic, "AsyncAnthropic", Client)
    return sent


def inspect(client, headers, ai_review):
    files = {"original_image": ("a.jpg", photo(), "image/jpeg"), "current_image": ("b.jpg", photo(), "image/jpeg")}
    data = {"ai_review": "true"} if ai_review else {}
    return client.post("/api/v1/inspections/SHP-9001", files=files, data=data, headers=headers)


def test_no_review_unless_asked(client, inspector, monkeypatch):
    sent = fake_claude(monkeypatch)
    assert inspect(client, inspector, False).json()["ai_review"] is None
    assert sent == {}


def test_review_is_returned_and_saved(client, inspector, viewer, monkeypatch):
    sent = fake_claude(monkeypatch)
    result = inspect(client, inspector, True).json()
    assert result["ai_review"]["verdict"] == "possible_tampering"
    # The measured result is not overridden by the AI
    assert result["risk_level"] == "LOW"
    saved = client.get("/api/v1/inspections/SHP-9001", headers=viewer).json()
    assert saved["ai_review"]["differences"] == ["Cut wire"]
    assert [b["type"] for b in sent["messages"][0]["content"]] == ["text", "image", "text", "image"]


@pytest.mark.parametrize("stop_reason", ["refusal", "max_tokens", "schema_enforcement_failed"])
def test_unfinished_answers_are_discarded(client, inspector, monkeypatch, stop_reason):
    fake_claude(monkeypatch, stop_reason)
    result = inspect(client, inspector, True).json()
    assert result["ai_review"] is None and result["ai_review_error"]
    assert result["risk_level"] == "LOW"


def test_missing_credentials_keep_the_measured_result(client, inspector, monkeypatch, tmp_path):
    for name in ("ANTHROPIC_API_KEY", "ANTHROPIC_AUTH_TOKEN", "ANTHROPIC_PROFILE", "ANTHROPIC_BASE_URL"):
        monkeypatch.delenv(name, raising=False)
    monkeypatch.setenv("HOME", str(tmp_path))
    monkeypatch.setenv("ANTHROPIC_CONFIG_DIR", str(tmp_path))
    response = inspect(client, inspector, True)
    assert response.status_code == 200
    assert "credentials" in response.json()["ai_review_error"]
