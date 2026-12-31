import { PptxChart } from '../types';

function escapeRegex(value: string): string {
	return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function createChartMarkdown(chart: PptxChart): string {
	// Handle scatter charts
	if (chart.chart_type === 'XY_SCATTER') {
		const series = chart.series.filter(item => item.data?.length);

		if (!series.length) {
			return '';
		}

		const rows = series.flatMap(item =>
			item.data!.map(({ x, y }) => `| ${x} | ${y} |`),
		);

		return ['| X | Y |', '|---:|---:|', ...rows].join('\n');
	}

	// Handle category-based charts
	const categories = chart.categories ?? [];

	if (!categories.length || !chart.series.length) {
		return '';
	}

	const validSeries = chart.series.filter(series => series.values?.length);

	if (!validSeries.length) {
		return '';
	}

	const headers = ['Category', ...validSeries.map(series => series.name)];

	const separator = headers.map(() => '---');

	const rows = categories.map((category, index) => {
		const values = validSeries.map(series => {
			const value = series.values?.[index];
			return value ?? '';
		});

		return `| ${[category, ...values].join(' | ')} |`;
	});

	return [
		`| ${headers.join(' | ')} |`,
		`| ${separator.join(' | ')} |`,
		...rows,
	].join('\n');
}

export function mergePptxCharts(markdown: string, charts: PptxChart[]): string {
	let result = markdown;

	for (const chart of charts) {
		const slideRegex = new RegExp(`^## Slide ${chart.slide_number}:.*$`, 'm');

		const slideMatch = result.match(slideRegex);

		if (!slideMatch || slideMatch.index === undefined) {
			continue;
		}

		const slideStart = slideMatch.index;

		const remaining = result.slice(slideStart + slideMatch[0].length);

		const nextSlideIndex = remaining.search(/^## Slide \d+:/m);

		const slideEnd =
			nextSlideIndex === -1
				? result.length
				: slideStart + slideMatch[0].length + nextSlideIndex;

		let slideContent = result.slice(slideStart, slideEnd);

		const headingRegex = new RegExp(
			`^### Chart:\\s*${escapeRegex(chart.chart_title)}\\s*$`,
			'im',
		);

		const headingMatch = slideContent.match(headingRegex);

		if (!headingMatch || headingMatch.index === undefined) {
			continue;
		}

		const table = createChartMarkdown(chart);

		if (!table) {
			continue;
		}

		const headingEnd = headingMatch.index + headingMatch[0].length;

		const afterHeading = slideContent.slice(headingEnd);

		// Find the existing table, including wrapped table lines.
		const lines = afterHeading.split('\n');
		let tableStart = -1;
		let tableEnd = -1;

		for (let i = 0; i < lines.length; i++) {
			if (lines[i].trim().startsWith('|')) {
				tableStart = i;
				tableEnd = i;

				for (let j = i + 1; j < lines.length; j++) {
					if (
						lines[j].trim().startsWith('|') ||
						/^[\s:|-]+$/.test(lines[j].trim())
					) {
						tableEnd = j;
					} else {
						break;
					}
				}

				break;
			}
		}

		if (tableStart === -1) {
			continue;
		}

		const beforeTable = lines.slice(0, tableStart).join('\n');
		const afterTable = lines.slice(tableEnd + 1).join('\n');

		const updatedAfterHeading = [
			beforeTable.trimEnd(),
			'',
			table,
			'',
			afterTable.trimStart(),
		].join('\n');

		slideContent = slideContent.slice(0, headingEnd) + updatedAfterHeading;

		result =
			result.slice(0, slideStart) + slideContent + result.slice(slideEnd);
	}

	return result;
}
