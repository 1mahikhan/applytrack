import pytest


# tests never call the real Gemini API, even if the key is set on this machine
@pytest.fixture(autouse=True)
def no_gemini_key(monkeypatch):
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
