import logging

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

import gemini

logger = logging.getLogger(__name__)


def to_score(similarity: float) -> int:
    return round(max(0.0, min(1.0, similarity)) * 100)


def tfidf_similarity(resume_text: str, job_text: str) -> float:
    vectorizer = TfidfVectorizer(stop_words="english")
    try:
        vectors = vectorizer.fit_transform([resume_text, job_text])
    except ValueError:
        # happens when the texts have no real words, only stop words or symbols
        return 0.0
    return float(cosine_similarity(vectors[0], vectors[1])[0][0])


def gemini_similarity(resume_text: str, job_text: str) -> float:
    resume_vector, job_vector = gemini.embed([resume_text, job_text])
    return float(cosine_similarity([resume_vector], [job_vector])[0][0])


def match_score(resume_text: str, job_text: str) -> tuple[int, str]:
    if gemini.has_key():
        try:
            return to_score(gemini_similarity(resume_text, job_text)), "gemini"
        except Exception:
            logger.warning("Gemini embeddings failed, using TF-IDF instead", exc_info=True)
    return to_score(tfidf_similarity(resume_text, job_text)), "tfidf"
