from fastapi.testclient import TestClient

from main import MAX_PDF_BYTES, app

client = TestClient(app)


def make_pdf(text: str) -> bytes:
    stream = f"BT /F1 12 Tf 72 720 Td ({text}) Tj ET".encode()
    objects = [
        b"<< /Type /Catalog /Pages 2 0 R >>",
        b"<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
        b"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R "
        b"/Resources << /Font << /F1 5 0 R >> >> >>",
        b"<< /Length " + str(len(stream)).encode() + b" >>\nstream\n" + stream + b"\nendstream",
        b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    ]

    pdf = b"%PDF-1.4\n"
    offsets = []
    for number, body in enumerate(objects, start=1):
        offsets.append(len(pdf))
        pdf += f"{number} 0 obj\n".encode() + body + b"\nendobj\n"

    xref_start = len(pdf)
    pdf += f"xref\n0 {len(objects) + 1}\n0000000000 65535 f \n".encode()
    for offset in offsets:
        pdf += f"{offset:010d} 00000 n \n".encode()
    pdf += f"trailer\n<< /Size {len(objects) + 1} /Root 1 0 R >>\nstartxref\n{xref_start}\n%%EOF\n".encode()
    return pdf


def upload(name: str, data: bytes, content_type: str = "application/pdf"):
    return client.post("/resume", files={"file": (name, data, content_type)})


def test_health():
    assert client.get("/health").json() == {"status": "ok"}


def test_reads_text_from_a_pdf():
    response = upload("resume.pdf", make_pdf("Built a REST API in Python"))
    assert response.status_code == 200
    assert "Built a REST API in Python" in response.json()["text"]


def test_rejects_a_file_that_is_not_a_pdf():
    response = upload("resume.docx", b"hello", "application/msword")
    assert response.status_code == 415


def test_rejects_a_fake_pdf():
    response = upload("resume.pdf", b"just some text pretending to be a pdf")
    assert response.status_code == 415


def test_rejects_a_pdf_that_is_too_big():
    big = make_pdf("hi") + b"0" * MAX_PDF_BYTES
    response = upload("resume.pdf", big)
    assert response.status_code == 413


def test_rejects_a_broken_pdf():
    response = upload("resume.pdf", b"%PDF-1.4\nthis is not really a pdf")
    assert response.status_code == 422


def test_rejects_a_pdf_with_no_text():
    response = upload("resume.pdf", make_pdf(""))
    assert response.status_code == 422
