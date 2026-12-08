import json
import re

from pydantic import BaseModel, Field, ValidationError

import gemini

MAX_BULLETS = 5

PROMPT = """You help a student tailor their resume to a job posting.
Write up to {max_bullets} resume bullet points that rewrite experience already in the resume
so it matches the job better. Never invent jobs, tools or numbers that are not in the resume.
Skills the posting asks for that the resume does not mention: {missing}.

Answer with JSON only, in this shape:
{{"bullets": [{{"text": "the bullet", "reason": "why it fits this job"}}]}}

RESUME:
{resume}

JOB POSTING:
{job}
"""


class Bullet(BaseModel):
    text: str = Field(min_length=1, max_length=400)
    reason: str = Field(default="", max_length=400)


class BulletSuggestions(BaseModel):
    bullets: list[Bullet] = Field(min_length=1, max_length=MAX_BULLETS)


class BadModelOutput(Exception):
    pass


def load_json(raw: str):
    text = raw.strip()
    code_block = re.search(r"```(?:json)?\s*(.*?)```", text, re.DOTALL)
    if code_block:
        text = code_block.group(1).strip()
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        pass

    # keep only the outer {...} in case the model wrote a sentence around it
    start = text.find("{")
    end = text.rfind("}")
    if start == -1 or end <= start:
        raise BadModelOutput("no JSON object in the answer")
    try:
        return json.loads(text[start : end + 1])
    except json.JSONDecodeError as error:
        raise BadModelOutput("the answer is not valid JSON") from error


def parse_bullets(raw: str) -> BulletSuggestions:
    data = load_json(raw)
    if isinstance(data, list):
        data = {"bullets": data}
    if not isinstance(data, dict) or not isinstance(data.get("bullets"), list):
        raise BadModelOutput("the answer has no bullets list")

    bullets = []
    for item in data["bullets"][:MAX_BULLETS]:
        if isinstance(item, str):
            item = {"text": item}
        bullets.append(item)

    try:
        return BulletSuggestions.model_validate({"bullets": bullets})
    except ValidationError as error:
        raise BadModelOutput("the bullets don't match the expected shape") from error


def suggest_bullets(resume_text: str, job_text: str, missing_skills: list[str]) -> BulletSuggestions:
    prompt = PROMPT.format(
        max_bullets=MAX_BULLETS,
        missing=", ".join(missing_skills) or "none",
        resume=resume_text,
        job=job_text,
    )
    return parse_bullets(gemini.generate_json(prompt))
