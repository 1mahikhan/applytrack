from fastapi.testclient import TestClient

import gemini
from main import app
from matching import tfidf_similarity, to_score

client = TestClient(app)

resume = "Python developer. Built REST APIs with FastAPI and PostgreSQL. Wrote unit tests with pytest."
job = "We want a Python intern who can build REST APIs with FastAPI and PostgreSQL."
other_job = "Pastry chef needed for a busy bakery. Croissants, bread and cakes every morning."


def post_match(resume_text: str, job_description: str):
    return client.post("/match", json={"resume_text": resume_text, "job_description": job_description})


def test_uses_tfidf_without_a_key():
    response = post_match(resume, job)
    assert response.status_code == 200
    assert response.json()["method"] == "tfidf"
    assert 0 <= response.json()["score"] <= 100


def test_related_job_scores_higher_than_unrelated_job():
    assert post_match(resume, job).json()["score"] > post_match(resume, other_job).json()["score"]


def test_same_text_scores_100():
    assert post_match(job, job).json()["score"] == 100


def test_text_with_only_stop_words_scores_0():
    assert tfidf_similarity("the and of", job) == 0.0


def test_score_stays_between_0_and_100():
    assert to_score(-0.2) == 0
    assert to_score(1.3) == 100
    assert to_score(0.456) == 46


def test_uses_gemini_when_keyed(monkeypatch):
    monkeypatch.setenv("GEMINI_API_KEY", "test-key")
    monkeypatch.setattr(gemini, "embed", lambda texts: [[1.0, 0.0], [0.8, 0.6]])

    response = post_match(resume, job)
    assert response.json() == {"score": 80, "method": "gemini"}


def test_falls_back_to_tfidf_when_gemini_fails(monkeypatch):
    def rate_limited(texts):
        raise RuntimeError("429 RESOURCE_EXHAUSTED")

    monkeypatch.setenv("GEMINI_API_KEY", "test-key")
    monkeypatch.setattr(gemini, "embed", rate_limited)

    response = post_match(resume, job)
    assert response.status_code == 200
    assert response.json()["method"] == "tfidf"


def test_rejects_empty_text():
    assert post_match("", job).status_code == 422
    assert client.post("/match", json={"resume_text": resume}).status_code == 422
