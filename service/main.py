import logging
from typing import Literal

from fastapi import FastAPI, HTTPException, UploadFile
from pydantic import BaseModel, Field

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


@app.post("/missing-skills", response_model=SkillsResult)
def missing_skills(request: ResumeAndJob):
    matched, missing = compare_skills(request.resume_text, request.job_description)
    return SkillsResult(matched=matched, missing=missing)

