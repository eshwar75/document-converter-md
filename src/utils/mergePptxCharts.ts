import { PptxChart, PptxTable } from '../types';

function escapeRegex(value: string): string {
	return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// function createChartMarkdown(chart: PptxChart): string {
// 	const markdown: string[] = [];

// 	for (const plot of chart.plots) {
// 		const chartType = plot.chart_type;

// 		// Handle XY Scatter and Bubble charts
// 		if (chartType.includes('SCATTER') || chartType.includes('BUBBLE')) {
// 			const validSeries = plot.series.filter(series => series.data?.length);

// 			for (const series of validSeries) {
// 				if (!series.data?.length) continue;

// 				markdown.push(
// 					`### Series: ${series.name}`,
// 					'',
// 					'| X | Y |',
// 					'|---:|---:|',
// 					...series.data.map(({ x, y }) => `| ${x ?? ''} | ${y ?? ''} |`),
// 					'',
// 				);
// 			}

// 			continue;
// 		}

// 		// Handle category-based charts:
// 		// Column, Line, Pie, Bar, Area, Radar, etc.
// 		const categories = plot.categories ?? [];

// 		const validSeries = plot.series.filter(series => series.values?.length);

// 		if (!categories.length || !validSeries.length) {
// 			continue;
// 		}

// 		const headers = ['Category', ...validSeries.map(series => series.name)];

// 		const rows = categories.map((category, index) => {
// 			const values = validSeries.map(series => series.values?.[index] ?? '');

// 			return `| ${[category, ...values].join(' | ')} |`;
// 		});

// 		markdown.push(
// 			`### Chart: ${plot.chart_category}`,
// 			'',
// 			`| ${headers.join(' | ')} |`,
// 			`| ${headers.map(() => '---').join(' | ')} |`,
// 			...rows,
// 			'',
// 		);
// 	}

// 	return markdown.join('\n').trim();
// }

// function createChartMarkdown(chart: PptxChart): string {
// 	const markdown: string[] = [];

// 	for (const plot of chart.plots ?? []) {
// 		const chartType = plot.chart_type.toUpperCase();

// 		if (chartType.includes('SCATTER') || chartType.includes('BUBBLE')) {
// 			for (const series of plot.series) {
// 				if (!series.data?.length) continue;

// 				markdown.push(
// 					'| X | Y |',
// 					'|---:|---:|',
// 					...series.data.map(({ x, y }) => `| ${x ?? ''} | ${y ?? ''} |`),
// 				);
// 			}

// 			continue;
// 		}

// 		const categories = plot.categories ?? [];

// 		const validSeries = plot.series.filter(series => series.values?.length);

// 		if (!categories.length || !validSeries.length) continue;

// 		const headers = ['Category', ...validSeries.map(series => series.name)];

// 		markdown.push(
// 			`| ${headers.join(' | ')} |`,
// 			`| ${headers.map(() => '---').join(' | ')} |`,
// 			...categories.map((category, index) => {
// 				const values = validSeries.map(series => series.values?.[index] ?? '');

// 				return `| ${[category, ...values].join(' | ')} |`;
// 			}),
// 		);
// 	}

// 	return markdown.join('\n');
// }

// export function mergePptxCharts(markdown: string, charts: PptxChart[]): string {
// 	let result = markdown;

// 	for (const chart of charts) {
// 		const slideRegex = new RegExp(`^## Slide ${chart.slide_number}:.*$`, 'm');

// 		const slideMatch = result.match(slideRegex);

// 		if (!slideMatch || slideMatch.index === undefined) {
// 			continue;
// 		}

// 		const slideStart = slideMatch.index;

// 		const remaining = result.slice(slideStart + slideMatch[0].length);

// 		const nextSlideIndex = remaining.search(/^## Slide \d+:/m);

// 		const slideEnd =
// 			nextSlideIndex === -1
// 				? result.length
// 				: slideStart + slideMatch[0].length + nextSlideIndex;

// 		let slideContent = result.slice(slideStart, slideEnd);

// 		const headingRegex = new RegExp(
// 			`^### Chart:\\s*${escapeRegex(chart.chart_title)}\\s*$`,
// 			'im',
// 		);

// 		const headingMatch = slideContent.match(headingRegex);

// 		if (!headingMatch || headingMatch.index === undefined) {
// 			continue;
// 		}

// 		const table = createChartMarkdown(chart);

// 		if (!table) {
// 			continue;
// 		}

// 		const headingEnd = headingMatch.index + headingMatch[0].length;

// 		const afterHeading = slideContent.slice(headingEnd);

// 		// Find the existing table, including wrapped table lines.
// 		const lines = afterHeading.split('\n');
// 		let tableStart = -1;
// 		let tableEnd = -1;

// 		for (let i = 0; i < lines.length; i++) {
// 			if (lines[i].trim().startsWith('|')) {
// 				tableStart = i;
// 				tableEnd = i;

// 				for (let j = i + 1; j < lines.length; j++) {
// 					if (
// 						lines[j].trim().startsWith('|') ||
// 						/^[\s:|-]+$/.test(lines[j].trim())
// 					) {
// 						tableEnd = j;
// 					} else {
// 						break;
// 					}
// 				}

// 				break;
// 			}
// 		}

// 		if (tableStart === -1) {
// 			continue;
// 		}

// 		const beforeTable = lines.slice(0, tableStart).join('\n');
// 		const afterTable = lines.slice(tableEnd + 1).join('\n');

// 		const updatedAfterHeading = [
// 			beforeTable.trimEnd(),
// 			'',
// 			table,
// 			'',
// 			afterTable.trimStart(),
// 		].join('\n');

// 		slideContent = slideContent.slice(0, headingEnd) + updatedAfterHeading;

// 		result =
// 			result.slice(0, slideStart) + slideContent + result.slice(slideEnd);
// 	}

// 	return result;
// }

// export function mergePptxCharts(
// 	markdown: string,
// 	charts: PptxChart[],
// 	tables: PptxTable[],
// ): string {
// 	const slideSections = markdown.split(/(?=^## Slide \d+:)/gm);

// 	return slideSections
// 		.map((section, index) => {
// 			const slideNumber = index + 1;

// 			const slideCharts = charts.filter(
// 				chart => chart.slide_number === slideNumber,
// 			);

// 			const slideTables = tables.filter(
// 				table => table.slide_number === slideNumber,
// 			);

// 			let updatedSection = section;

// 			// Replace existing chart placeholders
// 			for (const chart of slideCharts) {
// 				const chartMarkdown = createChartMarkdown(chart);

// 				const chartHeading = chart.chart_title
// 					? `### Chart: ${chart.chart_title}`
// 					: `### Chart: ${chart.plots[0]?.series[0]?.name ?? 'Untitled Chart'}`;

// 				const chartRegex =
// 					/^### Chart(?:\s*:[^\n]*)?\s*\n[\s\S]*?(?=\n### |\n## Slide |\s*$)/m;

// 				if (chartRegex.test(updatedSection)) {
// 					updatedSection = updatedSection.replace(
// 						chartRegex,
// 						`${chartHeading}\n\n${chartMarkdown}\n\n`,
// 					);
// 				}
// 			}

// 			// Append native PowerPoint tables
// 			for (const table of slideTables) {
// 				const headers = table.columns;

// 				const tableMarkdown = [
// 					`### Table${table.table_title ? `: ${table.table_title}` : ''}`,
// 					'',
// 					`| ${headers.join(' | ')} |`,
// 					`| ${headers.map(() => '---').join(' | ')} |`,
// 					...table.rows.map(
// 						row => `| ${row.map(value => value ?? '').join(' | ')} |`,
// 					),
// 				].join('\n');

// 				updatedSection = `${updatedSection.trimEnd()}\n\n${tableMarkdown}\n`;
// 			}

// 			return updatedSection;
// 		})
// 		.join('\n')
// 		.trim();
// }

export function mergePptxCharts(
	markdown: string,
	charts: PptxChart[],
	tables: PptxTable[],
): string {
	const slideSections = markdown.split(/(?=^## Slide \d+:)/gm);

	return slideSections
		.map((section, index) => {
			const slideNumber = index + 1;

			const slideCharts = charts.filter(
				chart => chart.slide_number === slideNumber,
			);

			const slideTables = tables.filter(
				table => table.slide_number === slideNumber,
			);

			let updatedSection = section;

			// Replace existing MarkItDown chart content
			for (const chart of slideCharts) {
				const chartHeadingRegex = /^### Chart(?:\s*:[^\n]*)?[ \t]*$/m;

				const match = chartHeadingRegex.exec(updatedSection);

				if (!match) continue;

				const start = match.index;

				const nextHeading = updatedSection
					.slice(start + match[0].length)
					.search(/^### /m);

				const end =
					nextHeading === -1
						? updatedSection.length
						: start + match[0].length + nextHeading;

				const title =
					chart.chart_title ||
					chart.plots[0]?.series[0]?.name ||
					'Untitled Chart';

				const replacement = [
					`### Chart: ${title}`,
					'',
					createChartMarkdown(chart),
				].join('\n');

				updatedSection =
					updatedSection.slice(0, start) +
					replacement +
					'\n\n' +
					updatedSection.slice(end).replace(/^\s*/, '');
			}

			// Append extracted native tables
			for (const table of slideTables) {
				const headers = table.columns;

				const tableMarkdown = [
					`### Table${table.table_title ? `: ${table.table_title}` : ''}`,
					'',
					`| ${headers.join(' | ')} |`,
					`| ${headers.map(() => '---').join(' | ')} |`,
					...table.rows.map(
						row => `| ${row.map(value => value ?? '').join(' | ')} |`,
					),
				].join('\n');

				updatedSection = `${updatedSection.trimEnd()}\n\n${tableMarkdown}\n`;
			}

			return updatedSection.trimEnd();
		})
		.join('\n\n')
		.trim();
}

export function createChartMarkdown(chart: PptxChart): string {
	const markdown: string[] = [];

	for (const plot of chart.plots ?? []) {
		const chartType = plot.chart_type.toUpperCase();

		if (chartType.includes('SCATTER') || chartType.includes('BUBBLE')) {
			for (const series of plot.series) {
				if (!series.data?.length) continue;

				markdown.push(
					`**${series.name}**`,
					'',
					'| X | Y |',
					'|---:|---:|',
					...series.data.map(({ x, y }) => `| ${x ?? ''} | ${y ?? ''} |`),
				);
			}

			continue;
		}

		const categories = plot.categories ?? [];

		const validSeries = plot.series.filter(series => series.values?.length);

		if (!categories.length || !validSeries.length) continue;

		const headers = ['Category', ...validSeries.map(series => series.name)];

		markdown.push(
			`| ${headers.join(' | ')} |`,
			`| ${headers.map(() => '---').join(' | ')} |`,
			...categories.map((category, index) => {
				const values = validSeries.map(series => series.values?.[index] ?? '');

				return `| ${[category, ...values].join(' | ')} |`;
			}),
		);
	}

	return markdown.join('\n');
}
