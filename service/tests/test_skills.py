from fastapi.testclient import TestClient

from main import app
from skills import compare_skills, find_skills

client = TestClient(app)


def test_finds_skills_in_text():
    text = "Experience with Python, React.js, Postgres and Docker."
    assert find_skills(text) == ["Python", "React", "PostgreSQL", "Docker"]


def test_does_not_match_inside_other_words():
    assert find_skills("JavaScript developer") == ["JavaScript"]
    assert find_skills("C++ and C#") == ["C++", "C#"]
    assert find_skills("Our golf team plays on Fridays") == []


def test_matching_ignores_case():
    assert find_skills("AWS, aws and Aws") == ["AWS"]


def test_lists_skills_the_resume_is_missing():
    resume = "Built a Flask app in Python with SQL."
    job = "Looking for Python, SQL, Docker and Kubernetes experience."
    matched, missing = compare_skills(resume, job)
    assert matched == ["Python", "SQL"]
    assert missing == ["Docker", "Kubernetes"]


def test_missing_skills_endpoint():
    response = client.post(
        "/missing-skills",
        json={"resume_text": "I know Java and Git.", "job_description": "Java, Git and AWS required."},
    )
    assert response.status_code == 200
    assert response.json() == {"matched": ["Java", "Git"], "missing": ["AWS"]}
