from fastapi.testclient import TestClient

import gemini
from main import app

client = TestClient(app)


def use_fake_embeddings(monkeypatch, vector):
    monkeypatch.setenv("GEMINI_API_KEY", "test-key")
    monkeypatch.setattr(gemini, "embed", lambda texts: [vector for _ in texts])


def test_needs_a_key():
    response = client.post("/embed", json={"text": "Python developer"})
    assert response.status_code == 503
    assert "GEMINI_API_KEY" in response.json()["detail"]


def test_returns_the_vector(monkeypatch):
    use_fake_embeddings(monkeypatch, [0.5] * gemini.EMBED_DIMENSIONS)
    response = client.post("/embed", json={"text": "Python developer"})
    assert response.status_code == 200
    assert len(response.json()["vector"]) == gemini.EMBED_DIMENSIONS


def test_wrong_size_gives_502(monkeypatch):
    use_fake_embeddings(monkeypatch, [0.5, 0.5])
    assert client.post("/embed", json={"text": "Python developer"}).status_code == 502


def test_gemini_failure_gives_502(monkeypatch):
    def broken(texts):
        raise RuntimeError("network down")

    monkeypatch.setenv("GEMINI_API_KEY", "test-key")
    monkeypatch.setattr(gemini, "embed", broken)
    assert client.post("/embed", json={"text": "Python developer"}).status_code == 502


def test_empty_text_is_rejected():
    assert client.post("/embed", json={"text": ""}).status_code == 422
