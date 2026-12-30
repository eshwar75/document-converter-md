from .ocr_service import run_image_ocr
from .scanned_pdf_service import run_scanned_pdf_ocr

__all__ = [
    "run_image_ocr",
    "run_scanned_pdf_ocr",
]