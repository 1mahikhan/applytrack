import pytest
from fastapi.testclient import TestClient
from google.genai import errors

import gemini
from bullets import BadModelOutput, parse_bullets
from main import app

client = TestClient(app)

body = {
    "resume_text": "Built a Flask app in Python for 200 students.",
    "job_description": "Python and Docker internship.",
}
good_answer = '{"bullets": [{"text": "Built a Python Flask app used by 200 students", "reason": "Shows Python"}]}'


def use_fake_gemini(monkeypatch, answer):
    monkeypatch.setenv("GEMINI_API_KEY", "test-key")
    monkeypatch.setattr(gemini, "generate_json", lambda prompt: answer)


def test_needs_a_key():
    response = client.post("/suggest-bullets", json=body)
    assert response.status_code == 503
    assert "GEMINI_API_KEY" in response.json()["detail"]


def test_returns_bullets(monkeypatch):
    use_fake_gemini(monkeypatch, good_answer)
    response = client.post("/suggest-bullets", json=body)
    assert response.status_code == 200
    assert response.json()["bullets"][0]["text"] == "Built a Python Flask app used by 200 students"


def test_prompt_includes_the_missing_skills(monkeypatch):
    prompts = []
    monkeypatch.setenv("GEMINI_API_KEY", "test-key")
    monkeypatch.setattr(gemini, "generate_json", lambda prompt: prompts.append(prompt) or good_answer)

    client.post("/suggest-bullets", json=body)
    assert "Docker" in prompts[0]


def test_bad_json_gives_502(monkeypatch):
    use_fake_gemini(monkeypatch, "Sorry, I can't help with that.")
    assert client.post("/suggest-bullets", json=body).status_code == 502


def test_rate_limit_gives_503(monkeypatch):
    def rate_limited(prompt):
        raise errors.ClientError(429, {"error": {"code": 429, "message": "quota", "status": "RESOURCE_EXHAUSTED"}})

    monkeypatch.setenv("GEMINI_API_KEY", "test-key")
    monkeypatch.setattr(gemini, "generate_json", rate_limited)
    assert client.post("/suggest-bullets", json=body).status_code == 503


def test_repairs_a_markdown_code_block():
    result = parse_bullets("```json\n" + good_answer + "\n```")
    assert len(result.bullets) == 1


def test_repairs_text_around_the_json():
    result = parse_bullets("Here you go: " + good_answer + " Good luck!")
    assert result.bullets[0].reason == "Shows Python"


def test_repairs_a_plain_list_of_strings():
    result = parse_bullets('["Led a team of 3", "Wrote Python scripts"]')
    assert [bullet.text for bullet in result.bullets] == ["Led a team of 3", "Wrote Python scripts"]


def test_keeps_only_the_first_five_bullets():
    answer = '{"bullets": ' + str([f"Bullet {i}" for i in range(8)]).replace("'", '"') + "}"
    assert len(parse_bullets(answer).bullets) == 5


def test_rejects_bullets_with_the_wrong_shape():
    with pytest.raises(BadModelOutput):
        parse_bullets('{"bullets": [{"text": ""}]}')
    with pytest.raises(BadModelOutput):
        parse_bullets('{"bullets": []}')
    with pytest.raises(BadModelOutput):
        parse_bullets('{"ideas": ["one"]}')
