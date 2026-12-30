import pymupdf
import json
import sys
from constants import PdfType

def detect_pdf_type(pdf_path):
    document = pymupdf.open(pdf_path)

    pages = []

    try:
        for page_number, page in enumerate(document):
            text = page.get_text("text").strip()

            pages.append({
                "page": page_number + 1,
                "has_text": bool(text),
                "text_length": len(text)
            })

    finally:
        document.close()

    has_text = any(page["has_text"] for page in pages)
    has_scanned_pages = any(not page["has_text"] for page in pages)

    if has_text and has_scanned_pages:
        pdf_type = PdfType.MIXED
    elif has_text:
        pdf_type = PdfType.TEXT
    else:
        pdf_type = PdfType.SCANNED

    return {
        "pdf_type": pdf_type,
        "pages": pages
    }


if __name__ == "__main__":
    if len(sys.argv) < 2:
        raise ValueError("Usage: pdf_detector.py <pdf_path>")

    result = detect_pdf_type(sys.argv[1])

    print(json.dumps(result, ensure_ascii=False))