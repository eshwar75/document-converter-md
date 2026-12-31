export interface PptxChartPoint {
	x: number | null;
	y: number | null;
	size?: number | null;
}

export interface PptxChartColor {
	type: 'rgb' | 'theme';
	value: string;
}

export interface PptxChartSeriesVisual {
	fill_color: PptxChartColor | null;
	line_color: PptxChartColor | null;
	line_width: string | null;
	marker: {
		symbol: string | null;
		size: string | null;
	} | null;
}

export interface PptxChartSeries {
	name: string;
	values?: (number | null)[];
	data?: PptxChartPoint[];
	visual: PptxChartSeriesVisual;
}

export interface PptxChartDataLabels {
	show_value: boolean;
	show_category_name: boolean;
	show_series_name: boolean;
	show_percentage: boolean;
	number_format: string | null;
}

export interface PptxChartPlot {
	chart_type: string;
	chart_category: string;
	categories?: string[];
	series: PptxChartSeries[];
	data_labels: PptxChartDataLabels | null;
}

export interface PptxChartAxis {
	title: string;
	minimum_scale: number | null;
	maximum_scale: number | null;
	major_unit: number | null;
	minor_unit: number | null;
	major_gridlines: boolean;
	minor_gridlines: boolean;
	number_format: string | null;
}

export interface PptxChartVisual {
	title: {
		text: string;
		overlay: string | null;
	} | null;
	legend: {
		visible: boolean;
		position?: string | null;
		overlay?: string | null;
	};
	axes: {
		category_axis: PptxChartAxis | null;
		value_axis: PptxChartAxis | null;
	};
}

export interface PptxChart {
	slide_number: number;
	chart_title: string;
	plots: PptxChartPlot[];
	visual: PptxChartVisual;
}

export interface PptxTable {
	slide_number: number;
	table_title: string;
	description: string;
	columns: string[];
	rows: (string | number | null)[][];
}

export interface PptxShape {
	slide_number: number;
	shape_id: number;
	shape_type: string;
	name: string;
	text: string;
	position: {
		left: number;
		top: number;
		width: number;
		height: number;
	};
}

export interface PptxConnector {
	slide_number: number;
	shape_id: number;
	connector_type: string;
	start_shape_id?: number | null;
	end_shape_id?: number | null;
}

export interface PptxContent {
	charts: PptxChart[];
	tables: PptxTable[];
	shapes: PptxShape[];
	connectors: PptxConnector[];
}
