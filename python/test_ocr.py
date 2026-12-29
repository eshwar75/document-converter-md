
from pathlib import Path
from paddleocr import PaddleOCR

PROJECT_ROOT = Path(__file__).resolve().parents[3]
IMAGE_PATH = BASE_DIR / "input" / "sample.png"

if not IMAGE_PATH.exists():
    raise FileNotFoundError(f"Image not found: {IMAGE_PATH}")

ocr = PaddleOCR(
    lang="en",
    use_doc_orientation_classify=True,
    use_doc_unwarping=True,
    use_textline_orientation=True,
    device="cpu",
)

results = ocr.predict(str(IMAGE_PATH))

for page in results:
    data = page.json
    if callable(data):
        data = data()

    for text in data["res"]["rec_texts"]:
        print(text)