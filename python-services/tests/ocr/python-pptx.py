from pathlib import Path
from pptx import Presentation
from pptx.enum.chart import XL_CHART_TYPE

# Project root
PROJECT_ROOT = Path(__file__).resolve().parents[3]

# PPTX file path
PPTX_PATH = (
    PROJECT_ROOT
    / "input"
    / "pptx"
    / "pptx_test_03_mixed_content.pptx"
)

if not PPTX_PATH.exists():
    raise FileNotFoundError(f"PPTX not found: {PPTX_PATH}")

# Load PowerPoint
prs = Presentation(str(PPTX_PATH))

# Extract chart data
for slide_number, slide in enumerate(prs.slides, start=1):
    for shape in slide.shapes:

        if not shape.has_chart:
            continue

        chart = shape.chart

        print(f"\nSlide: {slide_number}")
        print(f"Chart type: {chart.chart_type}")

        if chart.chart_type == XL_CHART_TYPE.XY_SCATTER:
            for series in chart.series:
                print(f"Series: {series.name}")

                x_values = []
                y_values = []

                for point in series._element.xpath(
                    './/c:xVal//c:numCache/c:pt'
                ):
                    x_values.append(float(point.xpath('./c:v')[0].text))

                for point in series._element.xpath(
                    './/c:yVal//c:numCache/c:pt'
                ):
                    y_values.append(float(point.xpath('./c:v')[0].text))

                for x, y in zip(x_values, y_values):
                    print(f"X: {x}, Y: {y}")
