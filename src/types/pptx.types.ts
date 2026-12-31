export interface PptxTable {
	slide_number: number;
	table_title: string;
	description: string;
	columns: string[];
	rows: (string | number | null)[][];
}

export interface PptxChartPoint {
	x: number;
	y: number;
}

export interface PptxChartSeries {
	name: string;
	values?: (number | null)[];
	data?: PptxChartPoint[];
}

export interface PptxChart {
	slide_number: number;
	chart_type: string;
	chart_title: string;
	categories?: string[];
	series: PptxChartSeries[];
}
