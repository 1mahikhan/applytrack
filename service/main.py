import logging
from typing import Literal

from fastapi import FastAPI, HTTPException, UploadFile
from google.genai import errors
from pydantic import BaseModel, Field

import gemini
from bullets import BadModelOutput, BulletSuggestions, suggest_bullets
from matching import match_score
from pdftext import MAX_TEXT_LENGTH, pdf_to_text
from skills import compare_skills

MAX_PDF_BYTES = 2 * 1024 * 1024

logger = logging.getLogger(__name__)

app = FastAPI(title="ApplyTrack match service")


class ResumeAndJob(BaseModel):
    resume_text: str = Field(min_length=1, max_length=MAX_TEXT_LENGTH)
    job_description: str = Field(min_length=1, max_length=MAX_TEXT_LENGTH)


class ResumeText(BaseModel):
    text: str


class MatchResult(BaseModel):
    score: int
    method: Literal["gemini", "tfidf"]


class SkillsResult(BaseModel):
    matched: list[str]
    missing: list[str]


class TextToEmbed(BaseModel):
    text: str = Field(min_length=1, max_length=MAX_TEXT_LENGTH)


class Embedding(BaseModel):
    vector: list[float]


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/resume", response_model=ResumeText)
async def upload_resume(file: UploadFile):
    has_pdf_name = (file.filename or "").lower().endswith(".pdf")
    if file.content_type != "application/pdf" and not has_pdf_name:
        raise HTTPException(415, "Upload your resume as a PDF.")

    data = await file.read(MAX_PDF_BYTES + 1)
    if len(data) > MAX_PDF_BYTES:
        raise HTTPException(413, "The PDF is too big (max 2 MB).")
    if not data.startswith(b"%PDF"):
        raise HTTPException(415, "That file is not a real PDF.")

    try:
        text = pdf_to_text(data)
    except Exception:
        logger.warning("Could not read an uploaded PDF", exc_info=True)
        raise HTTPException(422, "Could not read that PDF.")
    if text == "":
        raise HTTPException(422, "No text found in the PDF. Scanned resumes are not supported.")

    return ResumeText(text=text)


@app.post("/match", response_model=MatchResult)
def match(request: ResumeAndJob):
    score, method = match_score(request.resume_text, request.job_description)
    return MatchResult(score=score, method=method)


@app.post("/embed", response_model=Embedding)
def embed_text(request: TextToEmbed):
    if not gemini.has_key():
        raise HTTPException(503, "Embeddings need GEMINI_API_KEY. Set it and restart the service.")

    try:
        vector = gemini.embed([request.text])[0]
    except Exception:
        logger.warning("Gemini embedding request failed", exc_info=True)
        raise HTTPException(502, "Gemini could not make an embedding right now. Try again later.")
    if len(vector) != gemini.EMBED_DIMENSIONS:
        raise HTTPException(502, "Gemini sent back an embedding of the wrong size.")
    return Embedding(vector=vector)


@app.post("/missing-skills", response_model=SkillsResult)
def missing_skills(request: ResumeAndJob):
    matched, missing = compare_skills(request.resume_text, request.job_description)
    return SkillsResult(matched=matched, missing=missing)


@app.post("/suggest-bullets", response_model=BulletSuggestions)
def bullet_suggestions(request: ResumeAndJob):
    if not gemini.has_key():
        raise HTTPException(503, "Bullet suggestions need GEMINI_API_KEY. Set it and restart the service.")

    _, missing = compare_skills(request.resume_text, request.job_description)
    try:
        return suggest_bullets(request.resume_text, request.job_description, missing)
    except BadModelOutput:
        logger.warning("Gemini returned bullets we could not read", exc_info=True)
        raise HTTPException(502, "Gemini sent back an answer we could not read. Try again.")
    except Exception as error:
        logger.warning("Gemini request failed", exc_info=True)
        if isinstance(error, errors.APIError) and error.code == 429:
            raise HTTPException(503, "Gemini's free rate limit was hit. Wait a minute and try again.")
        raise HTTPException(502, "Gemini could not answer right now. Try again later.")
