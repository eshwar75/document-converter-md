
import pymupdf
import json
from pathlib import Path
from paddleocr import PaddleOCR

ocr = PaddleOCR(
    lang="en",
    use_textline_orientation=True
)

PROJECT_ROOT = Path(__file__).resolve().parents[3]

PDF_PATH = PROJECT_ROOT / "input" / "pdf" / "Scanned_Document.pdf"

def process_pdf(pdf_path):
    document = pymupdf.open(pdf_path)
    results = []

    for page_number, page in enumerate(document):
        pix = page.get_pixmap(dpi=200)

        image_path = f"/tmp/page-{page_number}.png"
        pix.save(image_path)

        result = ocr.predict(image_path)

        results.append({
            "page": page_number + 1,
            "result": result
        })

    document.close()

    print(json.dumps(results, default=str, indent=2))


if __name__ == "__main__":
    process_pdf(PDF_PATH)
