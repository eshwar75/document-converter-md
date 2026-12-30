
# import pymupdf
# import json
# import sys
# from pathlib import Path
# from paddleocr import PaddleOCR

# ocr = PaddleOCR(
#     lang="en",
#     use_textline_orientation=True
# )


# def process_pdf(pdf_path, output_path):
#     document = pymupdf.open(pdf_path)
#     results = []

#     try:
#         for page_number, page in enumerate(document):
#             pix = page.get_pixmap(dpi=200)

#             image_path = f"/tmp/page-{page_number}.png"
#             pix.save(image_path)

#             ocr_results = ocr.predict(image_path)

#             for item in ocr_results:
#                 page_text = item.json["res"]["rec_texts"]

#                 results.append({
#                     "page": page_number + 1,
#                     "text": "\n".join(page_text)
#                 })

#     finally:
#         document.close()

#     output_path = Path(output_path)
#     output_path.parent.mkdir(parents=True, exist_ok=True)

#     with output_path.open("w", encoding="utf-8") as file:
#         json.dump(results, file, ensure_ascii=False, indent=2)


# if __name__ == "__main__":
#     if len(sys.argv) < 3:
#         print("Usage: scanned_pdf.py <pdf_path> <output_path>")
#         sys.exit(1)

#     process_pdf(sys.argv[1], sys.argv[2])

# import pymupdf
# import json
# import sys
# import tempfile
# from pathlib import Path
# from paddleocr import PaddleOCR

# ocr = PaddleOCR(
#     lang="en",
#     use_textline_orientation=True
# )


# def run_scanned_pdf_ocr(pdf_path):
#     document = pymupdf.open(pdf_path)
#     results = []

#     try:
#         with tempfile.TemporaryDirectory() as temp_dir:
#             for page_number, page in enumerate(document):
#                 pix = page.get_pixmap(dpi=200)

#                 image_path = Path(temp_dir) / f"page-{page_number}.png"
#                 pix.save(str(image_path))

#                 ocr_results = ocr.predict(str(image_path))

#                 for item in ocr_results:
#                     data = item.json

#                     if callable(data):
#                         data = data()

#                     page_text = data["res"]["rec_texts"]

#                     results.append({
#                         "page": page_number + 1,
#                         "text": "\n".join(page_text)
#                     })

#     finally:
#         document.close()

#     return results


# if __name__ == "__main__":
    # if len(sys.argv) < 2:
    #     raise ValueError("Usage: scanned_pdf.py <pdf_path>")

    # output = run_scanned_pdf_ocr(sys.argv[1])

    # print(json.dumps(output, ensure_ascii=False))


import json
import sys
import tempfile
from pathlib import Path

import pymupdf
from paddleocr import PaddleOCR


ocr = PaddleOCR(
    lang="en",
    use_textline_orientation=True,
)


def run_scanned_pdf_ocr(pdf_path: str) -> list[dict]:
    results = []

    with pymupdf.open(pdf_path) as document:
        with tempfile.TemporaryDirectory() as temp_dir:
            for page_number, page in enumerate(document, start=1):
                pix = page.get_pixmap(dpi=200)

                image_path = Path(temp_dir) / f"page-{page_number}.png"
                pix.save(str(image_path))

                ocr_results = ocr.predict(str(image_path))

                page_text = []

                for item in ocr_results:
                    data = item.json

                    if callable(data):
                        data = data()

                    page_text.extend(data.get("res", {}).get("rec_texts", []))

                results.append({
                    "page": page_number,
                    "text": "\n".join(page_text),
                })

    return results


if __name__ == "__main__":
    if len(sys.argv) < 2:
        raise ValueError("Usage: scanned_pdf_service.py <pdf_path>")

    output = run_scanned_pdf_ocr(sys.argv[1])

    print(json.dumps(output, ensure_ascii=False))
