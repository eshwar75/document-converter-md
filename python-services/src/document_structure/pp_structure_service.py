
# import sys
# import json
# from pathlib import Path
# from paddleocr import PPStructureV3


# def process_document(input_path: str) -> dict:
#     file_path = Path(input_path)

#     if not file_path.exists():
#         raise FileNotFoundError(f"File not found: {input_path}")

#     # Initialize PP-StructureV3
#     pipeline = PPStructureV3(
#         lang="en",
#         use_doc_orientation_classify=True,
#         use_doc_unwarping=True,
#         use_textline_orientation=True,
#         device="cpu",
#     )

#     # Process image or PDF
#     results = pipeline.predict(input=str(file_path))

#     markdown_pages = []
#     structured_pages = []

#     for page_number, result in enumerate(results, start=1):
#         # Extract Markdown
#         markdown_data = result.markdown
#         markdown_text = markdown_data.get("markdown_texts", "")

#         print(
#             f"Markdown output type: {type(markdown_result)}",
#             file=sys.stderr
#         )

#         if isinstance(markdown_text, list):
#             print(
#                 f"Markdown output keys: {list(markdown_result.keys())}",
#                 file=sys.stderr
#             )
#             markdown_text = "\n".join(markdown_text)

#         markdown_pages.append(markdown_text)

#         # Extract structured JSON
#         structured_pages.append({
#             "page": page_number,
#             "data": result.json,
#         })

#     # Combine all pages into one Markdown document
#     markdown = pipeline.concatenate_markdown_pages(
#         [result.markdown for result in results]
#     )

#     return {
#         "metadata": {
#             "filename": file_path.name,
#             "file_type": file_path.suffix.lower(),
#             "total_pages": len(structured_pages),
#             "conversion_engine": "pp-structure-v3",
#             "conversion_format": "markdown",
#         },
#         "content": {
#             "format": "markdown",
#             "text": markdown,
#             "pages": structured_pages,
#         },
#     }


# def main():
#     if len(sys.argv) < 2:
#         raise ValueError(
#             "Usage: pp_structure_service.py <input_path>"
#         )

#     result = process_document(sys.argv[1])

#     # Only JSON goes to stdout
#     print(json.dumps(result, ensure_ascii=False, default=str))


# if __name__ == "__main__":
#     main()


import sys
import json
from pathlib import Path
from paddleocr import PPStructureV3
from utils import analyze_ocr_quality, render_pdf_pages

# def extract_markdown(result) -> str:
#     """Extract Markdown text from a PP-StructureV3 page result."""

#     markdown_data = result.markdown

#     if isinstance(markdown_data, dict):
#         markdown_text = markdown_data.get("markdown_texts", "")

#         if isinstance(markdown_text, list):
#             return "\n".join(str(item) for item in markdown_text)

#         if isinstance(markdown_text, str):
#             return markdown_text

#         return str(markdown_text) if markdown_text else ""

#     if isinstance(markdown_data, str):
#         return markdown_data

#     return ""


def extract_markdown(result) -> str:
    """Extract Markdown text from PP-StructureV3 output."""

    markdown_data = result.markdown

    if isinstance(markdown_data, dict):
        markdown_text = markdown_data.get("markdown_texts", "")

        if isinstance(markdown_text, list):
            return "\n\n".join(
                str(item) for item in markdown_text if item
            )

        if isinstance(markdown_text, str):
            return markdown_text

    if isinstance(markdown_data, str):
        return markdown_data

    return ""


def process_document(input_path: str) -> dict:
    file_path = Path(input_path).resolve()

    if not file_path.exists():
        raise FileNotFoundError(f"File not found: {file_path}")

    if not file_path.is_file():
        raise ValueError(f"Input path is not a file: {file_path}")

    # Initialize PP-StructureV3
    pipeline = PPStructureV3(
        lang="en",
        use_doc_orientation_classify=True,
        use_doc_unwarping=True,
        use_textline_orientation=True,
        device="cpu",
    )

    # Process image or PDF
    results = pipeline.predict(input=str(file_path))

    markdown_pages = []
    structured_pages = []

    for page_number, result in enumerate(results, start=1):
        # Extract Markdown
        markdown_text = extract_markdown(result)
        quality_report = analyze_ocr_quality(markdown_text)

        markdown_pages.append(markdown_text)

        # Extract structured JSON
        structured_pages.append({
            "page": page_number,
            "text": markdown_text,
            "quality": quality_report,
            "data": result.json,
        })

    # Combine all pages into one Markdown document
    markdown = "\n\n".join(
        page for page in markdown_pages if page.strip()
    )

    if not markdown.strip():
        raise ValueError(
            "PP-StructureV3 returned empty Markdown."
        )

    return {
        "metadata": {
            "filename": file_path.name,
            "file_type": file_path.suffix.lower(),
            "total_pages": len(structured_pages),
            "conversion_engine": "pp-structure-v3",
            "conversion_format": "markdown",
        },
        "content": {
            "format": "markdown",
            "text": markdown,
            "pages": structured_pages,
        },
    }


# def process_document(input_path: str) -> dict:
#     file_path = Path(input_path).resolve()

#     if not file_path.exists():
#         raise FileNotFoundError(f"File not found: {file_path}")

#     # Initialize PP-StructureV3

#     pipeline = PPStructureV3(
#         lang="en",

#         # Disable optional preprocessing
#         use_doc_orientation_classify=False,
#         use_doc_unwarping=False,
#         use_textline_orientation=False,

#         # Disable unnecessary recognition modules
#         use_formula_recognition=False,
#         use_seal_recognition=False,
#         use_chart_recognition=False,

#         # Keep table recognition enabled
#         use_table_recognition=True,

#         # Lightweight models
#         text_detection_model_name="PP-OCRv5_mobile_det",
#         text_recognition_model_name="PP-OCRv5_mobile_rec",
#         layout_detection_model_name="PP-DocLayout-S",

#         device="cpu",
#     )

#     # Render PDF pages into 300 DPI images
#     temp_dir = (
#         file_path.parent.parent.parent
#         / "output"
#         / "temp"
#         / file_path.stem
#     )

#     page_images = render_pdf_pages(
#         str(file_path),
#         str(temp_dir),
#         dpi=200,
#     )

#     # Process each rendered page
#     results = []

#     for image_path in page_images:
#         page_result = pipeline.predict(input=image_path)
#         results.extend(page_result)

#     markdown_pages = []
#     structured_pages = []

#     for page_number, result in enumerate(results, start=1):
#         markdown_text = extract_markdown(result)

#         markdown_pages.append(markdown_text)

#         structured_pages.append({
#             "page": page_number,
#             "text": markdown_text,
#             "quality": analyze_ocr_quality(markdown_text),
#             "data": result.json,
#         })

#     markdown = "\n\n".join(
#         page for page in markdown_pages if page.strip()
#     )

#     if not markdown.strip():
#         raise ValueError("PP-StructureV3 returned empty Markdown.")

#     return {
#         "metadata": {
#             "filename": file_path.name,
#             "file_type": file_path.suffix.lower(),
#             "total_pages": len(structured_pages),
#             "conversion_engine": "pp-structure-v3",
#             "conversion_format": "markdown",
#         },
#         "content": {
#             "format": "markdown",
#             "text": markdown,
#             "quality": analyze_ocr_quality(markdown),
#             "pages": structured_pages,
#         },
#     }

def main():
    if len(sys.argv) < 2:
        raise ValueError(
            "Usage: pp_structure_service.py <input_path>"
        )

    try:
        result = process_document(sys.argv[1])

        # Only JSON goes to stdout
        print(json.dumps(result, ensure_ascii=False, default=str))

    except Exception as error:
        print(f"PP-StructureV3 Error: {error}", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
