import sys
from paddleocr import PaddleOCR

def main():
    image_path = sys.argv[1]

    ocr = PaddleOCR(
        lang="en",
        use_doc_orientation_classify=True,
        use_doc_unwarping=True,
        use_textline_orientation=True,
        device="cpu",
    )

    results = ocr.predict(image_path)

    for page in results:
        data = page.json
        if callable(data):
            data = data()

        for text in data["res"]["rec_texts"]:
            print(text)

if __name__ == "__main__":
    main()