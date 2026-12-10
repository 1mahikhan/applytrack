import os

from google import genai

EMBED_MODEL = os.environ.get("GEMINI_EMBED_MODEL", "gemini-embedding-001")
TEXT_MODEL = os.environ.get("GEMINI_MODEL", "gemini-2.5-flash")
# the web app stores these in a pgvector column of this size, so the two must match
EMBED_DIMENSIONS = 768


def has_key() -> bool:
    return bool(os.environ.get("GEMINI_API_KEY"))


def get_client():
    return genai.Client(api_key=os.environ["GEMINI_API_KEY"])


def embed(texts: list[str]) -> list[list[float]]:
    result = get_client().models.embed_content(
        model=EMBED_MODEL,
        contents=texts,
        config={"output_dimensionality": EMBED_DIMENSIONS},
    )
    return [embedding.values for embedding in result.embeddings]


def generate_json(prompt: str) -> str:
    response = get_client().models.generate_content(
        model=TEXT_MODEL,
        contents=prompt,
        config={"response_mime_type": "application/json"},
    )
    return response.text or ""
