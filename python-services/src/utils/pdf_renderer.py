
import pymupdf
from pathlib import Path


def render_pdf_pages(
    pdf_path: str,
    output_dir: str,
    dpi: int = 300,
) -> list[str]:
    """Render PDF pages into high-resolution PNG images."""

    pdf_file = Path(pdf_path)
    output_path = Path(output_dir)
    output_path.mkdir(parents=True, exist_ok=True)

    document = pymupdf.open(pdf_file)
    image_paths = []

    try:
        scale = dpi / 72
        matrix = pymupdf.Matrix(scale, scale)

        for page_number, page in enumerate(document, start=1):
            pixmap = page.get_pixmap(
                matrix=matrix,
                alpha=False,
            )

            image_path = output_path / f"page_{page_number}.png"
            pixmap.save(image_path)

            image_paths.append(str(image_path))

    finally:
        document.close()

    return image_paths
