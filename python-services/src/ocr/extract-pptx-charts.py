import json
import sys
from pathlib import Path

from pptx import Presentation
from pptx.enum.chart import XL_CHART_TYPE


def extract_pptx_charts(file_path: str):
    prs = Presentation(file_path)
    charts = []

    for slide_number, slide in enumerate(prs.slides, start=1):
        for shape in slide.shapes:
            if not shape.has_chart:
                continue

            chart = shape.chart

            # Initially handle scatter charts.
            if chart.chart_type != XL_CHART_TYPE.XY_SCATTER:
                continue

            chart_title = ""

            if chart.has_title:
                chart_title = chart.chart_title.text_frame.text.strip()

            series_data = []

            for series in chart.series:
                x_values = []
                y_values = []

                for point in series._element.xpath(
                    './/c:xVal//c:numCache/c:pt'
                ):
                    x_values.append(
                        float(point.xpath('./c:v')[0].text)
                    )

                for point in series._element.xpath(
                    './/c:yVal//c:numCache/c:pt'
                ):
                    y_values.append(
                        float(point.xpath('./c:v')[0].text)
                    )

                data = [
                    {"x": x, "y": y}
                    for x, y in zip(x_values, y_values)
                ]

                series_data.append({
                    "name": series.name,
                    "data": data,
                })

            charts.append({
                "slide_number": slide_number,
                "chart_type": "XY_SCATTER",
                "chart_title": chart_title,
                "series": series_data,
            })

    return charts


if __name__ == "__main__":
    if len(sys.argv) < 2:
        raise ValueError("PPTX file path is required")

    result = extract_pptx_charts(sys.argv[1])

    print(json.dumps(result))