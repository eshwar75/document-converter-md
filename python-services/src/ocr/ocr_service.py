
import sys

from paddleocr import PaddleOCR


def run_image_ocr(image_path: str) -> str:
    ocr = PaddleOCR(
        lang="en",
        use_doc_orientation_classify=True,
        use_doc_unwarping=True,
        use_textline_orientation=True,
        device="cpu",
    )

    results = ocr.predict(image_path)

    extracted_text = []

    for page in results:
        data = page.json

        if callable(data):
            data = data()

        extracted_text.extend(
            data.get("res", {}).get("rec_texts", [])
        )

    return "\n".join(extracted_text)


if __name__ == "__main__":
    if len(sys.argv) < 2:
        raise ValueError("Usage: ocr_service.py <image_path>")

    print(run_image_ocr(sys.argv[1]))

# import sys
# from paddleocr import PaddleOCR

# def run_image_ocr():
#     image_path = sys.argv[1]

#     ocr = PaddleOCR(
#         lang="en",
#         use_doc_orientation_classify=True,
#         use_doc_unwarping=True,
#         use_textline_orientation=True,
#         device="cpu",
#     )

#     results = ocr.predict(image_path)

#     for page in results:
#         data = page.json
#         if callable(data):
#             data = data()

#         for text in data["res"]["rec_texts"]:
#             print(text)

# if __name__ == "__main__":
#     if len(sys.argv) < 2:
#         raise ValueError("Usage: scanned_pdf.py <pdf_path>")
    
#     run_image_ocr()

    
#     import sys
# import json
# from paddleocr import PaddleOCR


# def main():
#     if len(sys.argv) < 2:
#         raise ValueError("Usage: ocr_service.py <image_path>")

#     image_path = sys.argv[1]

#     ocr = PaddleOCR(
#         lang="en",
#         use_doc_orientation_classify=True,
#         use_doc_unwarping=True,
#         use_textline_orientation=True,
#         device="cpu",
#     )

#     results = ocr.predict(image_path)

#     extracted_text = []

#     for page in results:
#         data = page.json

#         if callable(data):
#             data = data()

#         extracted_text.extend(data["res"]["rec_texts"])

#     output = {
#         "text": "\n".join(extracted_text)
#     }

#     print(json.dumps(output, ensure_ascii=False))


# if __name__ == "__main__":
#     main()