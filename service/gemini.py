import os

from google import genai

EMBED_MODEL = os.environ.get("GEMINI_EMBED_MODEL", "gemini-embedding-001")


def has_key() -> bool:
    return bool(os.environ.get("GEMINI_API_KEY"))


def get_client():
    return genai.Client(api_key=os.environ["GEMINI_API_KEY"])


def embed(texts: list[str]) -> list[list[float]]:
    result = get_client().models.embed_content(model=EMBED_MODEL, contents=texts)
    return [embedding.values for embedding in result.embeddings]

