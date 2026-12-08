from io import BytesIO

from pypdf import PdfReader

MAX_TEXT_LENGTH = 50000


def pdf_to_text(data: bytes) -> str:
    reader = PdfReader(BytesIO(data))
    pages = [page.extract_text() or "" for page in reader.pages]
    text = "\n".join(pages).strip()
    return text[:MAX_TEXT_LENGTH]
