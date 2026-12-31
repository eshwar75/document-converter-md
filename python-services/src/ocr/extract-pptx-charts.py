
# import json
# import sys

# from pptx import Presentation
# from pptx.enum.chart import XL_CHART_TYPE


# def get_chart_title(chart):
#     if chart.has_title:
#         return chart.chart_title.text_frame.text.strip()
#     return ""


# def get_chart_type(chart):
#     return str(chart.chart_type).split(" ")[0]


# def extract_scatter_data(series):
#     x_values = []
#     y_values = []

#     for point in series._element.xpath(
#         './/c:xVal//c:numCache/c:pt'
#     ):
#         x_values.append(float(point.xpath('./c:v')[0].text))

#     for point in series._element.xpath(
#         './/c:yVal//c:numCache/c:pt'
#     ):
#         y_values.append(float(point.xpath('./c:v')[0].text))

#     return [
#         {"x": x, "y": y}
#         for x, y in zip(x_values, y_values)
#     ]


# def extract_pptx_charts(file_path: str):
#     prs = Presentation(file_path)
#     charts = []

#     for slide_number, slide in enumerate(prs.slides, start=1):
#         for shape in slide.shapes:

#             if not shape.has_chart:
#                 continue

#             chart = shape.chart

#             chart_data = {
#                 "slide_number": slide_number,
#                 "chart_type": get_chart_type(chart),
#                 "chart_title": get_chart_title(chart),
#             }

#             if chart.chart_type == XL_CHART_TYPE.XY_SCATTER:
#                 chart_data["series"] = [
#                     {
#                         "name": series.name,
#                         "data": extract_scatter_data(series),
#                     }
#                     for series in chart.series
#                 ]

#             else:
#                 plot = chart.plots[0]

#                 chart_data["categories"] = [
#                     category.label
#                     for category in plot.categories
#                 ]

#                 chart_data["series"] = [
#                     {
#                         "name": series.name,
#                         "values": [
#                             float(value) if value is not None else None
#                             for value in series.values
#                         ],
#                     }
#                     for series in chart.series
#                 ]

#             charts.append(chart_data)

#     return charts


# if __name__ == "__main__":
#     if len(sys.argv) < 2:
#         raise ValueError("PPTX file path is required")

#     result = extract_pptx_charts(sys.argv[1])

#     print(json.dumps(result))


import json
import sys
from pathlib import Path

from pptx import Presentation
from pptx.enum.chart import XL_CHART_TYPE


# ---------------------------------------------------------
# General helpers
# ---------------------------------------------------------

def safe_get(callback, default=None):
    try:
        return callback()
    except (AttributeError, TypeError, ValueError, IndexError):
        return default


def clean_number(value):
    if value is None:
        return None

    try:
        return float(value)
    except (TypeError, ValueError):
        return None


def get_chart_title(chart):
    if not chart.has_title:
        return ""

    return safe_get(
        lambda: chart.chart_title.text_frame.text.strip(),
        ""
    )


def get_chart_type(plot):
    element = safe_get(lambda: plot._element)

    if element is None:
        return "UNKNOWN"

    xml_tag = element.tag.split("}")[-1]

    chart_types = {
        "barChart": "BAR",
        "lineChart": "LINE",
        "pieChart": "PIE",
        "doughnutChart": "DOUGHNUT",
        "areaChart": "AREA",
        "scatterChart": "XY_SCATTER",
        "radarChart": "RADAR",
        "stockChart": "STOCK",
        "surfaceChart": "SURFACE",
        "bubbleChart": "BUBBLE",
    }

    return chart_types.get(xml_tag, "UNKNOWN")


def get_chart_category(chart_type):
    chart_type = chart_type.upper()

    if "SCATTER" in chart_type:
        return "XY Scatter"
    if "BUBBLE" in chart_type:
        return "XY Scatter"
    if "SURFACE" in chart_type:
        return "Surface"
    if "STOCK" in chart_type:
        return "Stock"
    if "RADAR" in chart_type:
        return "Radar"
    if "PIE" in chart_type or "DOUGHNUT" in chart_type:
        return "Pie"
    if "LINE" in chart_type:
        return "Line"
    if "AREA" in chart_type:
        return "Area"
    if "BAR" in chart_type:
        return "Bar"
    if "COLUMN" in chart_type:
        return "Column"

    return "Other"


# ---------------------------------------------------------
# XML helpers
# ---------------------------------------------------------

def get_xml_value(element, xpath):
    if element is None:
        return None

    nodes = safe_get(lambda: element.xpath(xpath), [])

    if not nodes:
        return None

    return safe_get(lambda: nodes[0].text)


def get_color(element):
    if element is None:
        return None

    # Explicit RGB color
    rgb = get_xml_value(
        element,
        ".//a:srgbClr/@val"
    )

    if rgb:
        return {
            "type": "rgb",
            "value": rgb
        }

    # Theme color
    theme = get_xml_value(
        element,
        ".//a:schemeClr/@val"
    )

    if theme:
        return {
            "type": "theme",
            "value": theme
        }

    return None


def get_series_visual_properties(series):
    element = series._element

    shape_properties = safe_get(
        lambda: element.xpath("./c:spPr")[0],
        None
    )

    line_properties = safe_get(
        lambda: shape_properties.xpath("./a:ln")[0],
        None
    )

    fill_color = get_color(shape_properties)
    line_color = get_color(line_properties)

    marker = safe_get(
        lambda: element.xpath("./c:marker")[0],
        None
    )

    marker_symbol = get_xml_value(
        marker,
        "./c:symbol/@val"
    )

    marker_size = get_xml_value(
        marker,
        "./c:size/@val"
    )

    return {
        "fill_color": fill_color,
        "line_color": line_color,
        "line_width": get_xml_value(
            line_properties,
            "./@w"
        ),
        "marker": {
            "symbol": marker_symbol,
            "size": marker_size
        } if marker is not None else None
    }


# ---------------------------------------------------------
# Chart title and legend properties
# ---------------------------------------------------------

def get_title_properties(chart):
    title = safe_get(lambda: chart._chartSpace.xpath(".//c:title")[0])

    if title is None:
        return None

    return {
        "text": get_chart_title(chart),
        "overlay": get_xml_value(
            title,
            "./c:overlay/@val"
        )
    }


def get_legend_properties(chart):
    if not safe_get(lambda: chart.has_legend, False):
        return {
            "visible": False
        }

    legend = safe_get(
        lambda: chart._chartSpace.xpath(".//c:legend")[0]
    )

    return {
        "visible": True,
        "position": get_xml_value(
            legend,
            "./c:legendPos/@val"
        ),
        "overlay": get_xml_value(
            legend,
            "./c:overlay/@val"
        )
    }


# ---------------------------------------------------------
# Axis properties
# ---------------------------------------------------------

def get_axis_properties(axis):
    if axis is None:
        return None

    title = safe_get(
        lambda: axis.axis_title.text_frame.text.strip(),
        ""
    ) if safe_get(lambda: axis.has_title, False) else ""

    return {
        "title": title,
        "minimum_scale": safe_get(
            lambda: axis.minimum_scale
        ),
        "maximum_scale": safe_get(
            lambda: axis.maximum_scale
        ),
        "major_unit": safe_get(
            lambda: axis.major_unit
        ),
        "minor_unit": safe_get(
            lambda: axis.minor_unit
        ),
        "major_gridlines": safe_get(
            lambda: axis.has_major_gridlines,
            False
        ),
        "minor_gridlines": safe_get(
            lambda: axis.has_minor_gridlines,
            False
        ),
        "number_format": safe_get(
            lambda: axis.tick_labels.number_format
        )
    }


def get_axes_properties(chart):
    return {
        "category_axis": get_axis_properties(
            safe_get(lambda: chart.category_axis)
        ),
        "value_axis": get_axis_properties(
            safe_get(lambda: chart.value_axis)
        )
    }


# ---------------------------------------------------------
# Data labels
# ---------------------------------------------------------

def get_data_label_properties(plot):
    labels = safe_get(lambda: plot.data_labels)

    if labels is None:
        return None

    return {
        "show_value": safe_get(
            lambda: labels.show_value,
            False
        ),
        "show_category_name": safe_get(
            lambda: labels.show_category_name,
            False
        ),
        "show_series_name": safe_get(
            lambda: labels.show_series_name,
            False
        ),
        "show_percentage": safe_get(
            lambda: labels.show_percentage,
            False
        ),
        "number_format": safe_get(
            lambda: labels.number_format
        )
    }


# ---------------------------------------------------------
# Chart data extraction
# ---------------------------------------------------------

def extract_categories(plot):
    return safe_get(
        lambda: [
            category.label
            for category in plot.categories
        ],
        []
    )


def extract_scatter_data(series):
    element = series._element

    x_values = []
    y_values = []

    x_points = safe_get(
        lambda: element.xpath(
            ".//c:xVal//c:numCache/c:pt"
        ),
        []
    )

    y_points = safe_get(
        lambda: element.xpath(
            ".//c:yVal//c:numCache/c:pt"
        ),
        []
    )

    for point in x_points:
        value = get_xml_value(point, "./c:v")
        x_values.append(clean_number(value))

    for point in y_points:
        value = get_xml_value(point, "./c:v")
        y_values.append(clean_number(value))

    return [
        {"x": x, "y": y}
        for x, y in zip(x_values, y_values)
    ]


def extract_series(series, chart_type):
    chart_type = str(chart_type).upper()

    result = {
        "name": safe_get(lambda: series.name, ""),
        "visual": get_series_visual_properties(series)
    }

    if "SCATTER" in chart_type or "BUBBLE" in chart_type:
        result["data"] = extract_scatter_data(series)

    else:
        result["values"] = [
            clean_number(value)
            for value in safe_get(
                lambda: list(series.values),
                []
            )
        ]

    return result

# ---------------------------------------------------------
# Plot extraction
# ---------------------------------------------------------

def extract_plot(plot):
    chart_type = get_chart_type(plot)

    print(f"Processing chart type: {chart_type}", file=sys.stderr)

    plot_data = {
        "chart_type": chart_type,
        "chart_category": get_chart_category(chart_type),
        "series": [
            extract_series(series, chart_type)
            for series in safe_get(
                lambda: list(plot.series),
                []
            )
        ],
        "data_labels": get_data_label_properties(plot)
    }

    if "SCATTER" in chart_type or "BUBBLE" in chart_type:
        return plot_data

    plot_data["categories"] = extract_categories(plot)

    return plot_data

# ---------------------------------------------------------
# Complete chart extraction
# ---------------------------------------------------------

def extract_chart(chart, slide_number):
    plots = [
        extract_plot(plot)
        for plot in safe_get(
            lambda: list(chart.plots),
            []
        )
    ]

    chart_type = (
        plots[0]["chart_type"]
        if plots else "UNKNOWN"
    )

    return {
        "slide_number": slide_number,
        "chart_title": get_chart_title(chart),

        # Each plot is preserved for combo charts.
        "plots": plots,

        "visual": {
            "title": get_title_properties(chart),
            "legend": get_legend_properties(chart),
            "axes": get_axes_properties(chart)
        }
    }

def extract_pptx_tables(file_path: str):
    prs = Presentation(file_path)
    tables = []

    for slide_number, slide in enumerate(prs.slides, start=1):
        for shape in slide.shapes:
            if shape.has_table:
                table = shape.table

                rows = [
                    [
                        cell.text.strip()
                        for cell in row.cells
                    ]
                    for row in table.rows
                ]

                if not rows:
                    continue

                tables.append({
                    "slide_number": slide_number,
                    "table_title": "",
                    "columns": rows[0],
                    "rows": rows[1:],
                })

    return tables

def extract_pptx_charts(file_path: str):
    prs = Presentation(file_path)

    charts = []
    tables = []

    for slide_number, slide in enumerate(prs.slides, start=1):
        for shape in slide.shapes:

            # Extract charts
            if shape.has_chart:
                chart = shape.chart
                charts.append(
                    extract_chart(chart, slide_number)
                )

            # Extract native PowerPoint tables
            if shape.has_table:
                table = shape.table

                rows = [
                    [
                        cell.text.strip()
                        for cell in row.cells
                    ]
                    for row in table.rows
                ]

                if rows:
                    tables.append({
                        "slide_number": slide_number,
                        "table_title": "",
                        "columns": rows[0],
                        "rows": rows[1:],
                    })

    return {
        "charts": charts,
        "tables": tables,
    }

# ---------------------------------------------------------
# CLI
# ---------------------------------------------------------

if __name__ == "__main__":
    if len(sys.argv) < 2:
        raise ValueError("PPTX file path is required")

    file_path = Path(sys.argv[1])

    if not file_path.exists():
        raise FileNotFoundError(
            f"PPTX file not found: {file_path}"
        )

    result = extract_pptx_charts(str(file_path))

    print(json.dumps(result, indent=2))
