import { PptxChart, PptxTable } from '../types';
import { normalizeTableRows } from './normalizeMarkdown';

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

function removeExistingChartSections(markdown: string): string {
	const lines = markdown.split('\n');
	const result: string[] = [];

	let skippingChart = false;

	for (const line of lines) {
		// Detect a chart heading
		if (/^### Chart(?:\s*:.*)?\s*$/.test(line)) {
			skippingChart = true;
			continue;
		}

		// Stop skipping when another heading starts
		if (skippingChart && /^#{1,3}\s/.test(line)) {
			skippingChart = false;
		}

		if (!skippingChart) {
			result.push(line);
		}
	}

	return result.join('\n').trim();
}

export function mergePptxCharts(
	markdown: string,
	charts: PptxChart[],
	tables: PptxTable[],
): string {
	const slideSections = markdown.split(/(?=^## Slide \d+:)/gm);

	return slideSections
		.map(section => {
			const slideHeading = section.match(/^## Slide (\d+):/m);

			if (!slideHeading) {
				return section.trim();
			}

			const slideNumber = Number(slideHeading[1]);

			// Remove existing MarkItDown chart output
			let updatedSection = removeExistingChartSections(section);

			// Get every chart belonging to this slide
			const slideCharts = charts.filter(
				chart => chart.slide_number === slideNumber,
			);

			// Generate Markdown for every extracted chart
			const chartMarkdown = slideCharts.map(chart => {
				const title =
					chart.chart_title ||
					chart.plots[0]?.series[0]?.name ||
					'Untitled Chart';

				return [`### Chart: ${title}`, '', createChartMarkdown(chart)].join(
					'\n',
				);
			});

			// Append all charts
			if (chartMarkdown.length) {
				updatedSection += '\n\n' + chartMarkdown.join('\n\n');
			}

			// Append only native tables not already present
			const slideTables = tables.filter(
				table => table.slide_number === slideNumber,
			);

			for (const table of slideTables) {
				if (hasEquivalentMarkdownTable(updatedSection, table)) {
					continue;
				}

				updatedSection += '\n\n' + createTableMarkdown(table);
			}

			return updatedSection.trim();
		})
		.join('\n\n')
		.trim();
}

export function createChartMarkdown(chart: PptxChart): string {
	const markdown: string[] = [];

	for (const plot of chart.plots ?? []) {
		const chartType = plot.chart_type.toUpperCase();

		if (chartType.includes('SCATTER')) {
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

		if (chartType === 'BUBBLE') {
			for (const series of plot.series) {
				if (!series.data?.length) continue;

				markdown.push(
					`**${series.name}**`,
					'',
					'| X | Y | Bubble Size |',
					'|---:|---:|---:|',
					...series.data.map(
						({ x, y, size }) => `| ${x ?? ''} | ${y ?? ''} | ${size ?? ''} |`,
					),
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

function hasEquivalentMarkdownTable(
	markdown: string,
	table: PptxTable,
): boolean {
	const expectedRows = normalizeTableRows([table.columns, ...table.rows]);

	const existingTables = extractMarkdownTables(markdown);

	return existingTables.some(existingTable => {
		const actualRows = normalizeTableRows(existingTable);

		return (
			actualRows.length === expectedRows.length &&
			actualRows.every((row, rowIndex) => {
				const expected = expectedRows[rowIndex];

				return (
					row.length === expected.length &&
					row.every((cell, cellIndex) => cell === expected[cellIndex])
				);
			})
		);
	});
}

function createTableMarkdown(table: PptxTable): string {
	const headers = table.columns;

	return [
		`### Table${table.table_title ? `: ${table.table_title}` : ''}`,
		'',
		`| ${headers.join(' | ')} |`,
		`| ${headers.map(() => '---').join(' | ')} |`,
		...table.rows.map(
			row => `| ${row.map(value => value ?? '').join(' | ')} |`,
		),
	].join('\n');
}

// function extractMarkdownTables(markdown: string): string[][][] {
// 	const lines = markdown.split('\n');
// 	const tables: string[][][] = [];

// 	let currentTable: string[][] = [];

// 	const saveTable = () => {
// 		if (currentTable.length > 0) {
// 			tables.push(currentTable);
// 			currentTable = [];
// 		}
// 	};

// 	for (const line of lines) {
// 		const trimmedLine = line.trim();

// 		// Check whether the line belongs to a Markdown table.
// 		if (!trimmedLine.startsWith('|') || !trimmedLine.endsWith('|')) {
// 			saveTable();
// 			continue;
// 		}

// 		// Extract individual cells.
// 		const cells = trimmedLine
// 			.slice(1, -1)
// 			.split('|')
// 			.map(cell => cell.trim());

// 		// Skip Markdown separator rows.
// 		const isSeparator = cells.every(cell => /^:?-+:?$/.test(cell));

// 		if (isSeparator) continue;

// 		currentTable.push(cells);
// 	}

// 	// Save the final table if the Markdown ends with one.
// 	saveTable();

// 	return tables;
// }
function extractMarkdownTables(markdown: string): string[][][] {
	const lines = markdown.split('\n');
	const tables: string[][][] = [];

	let currentTable: string[][] = [];

	const saveTable = () => {
		if (currentTable.length > 0) {
			tables.push(currentTable);
			currentTable = [];
		}
	};

	for (const line of lines) {
		const trimmed = line.trim();

		if (!trimmed.startsWith('|') || !trimmed.endsWith('|')) {
			saveTable();
			continue;
		}

		const cells = trimmed
			.slice(1, -1)
			.split('|')
			.map(cell => cell.trim());

		// Ignore Markdown separator rows.
		if (cells.every(cell => /^:?-+:?$/.test(cell))) {
			continue;
		}

		currentTable.push(cells);
	}

	saveTable();

	return tables;
}
