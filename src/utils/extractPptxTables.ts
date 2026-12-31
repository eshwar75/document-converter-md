import { PptxTable } from '../types';

function parseCell(value: string): string | number | null {
	const cleaned = value.trim();

	if (!cleaned) return null;

	// Convert numeric values, including comma-separated numbers.
	const numericValue = cleaned.replace(/,/g, '');

	if (/^-?\d+(\.\d+)?$/.test(numericValue)) {
		return Number(numericValue);
	}

	return cleaned;
}

function parseTableRows(lines: string[]): string[][] {
	return lines
		.filter(line => line.trim().startsWith('|'))
		.filter(line => !/^\|?[\s:|-]+\|?$/.test(line.trim()))
		.map(line =>
			line
				.trim()
				.replace(/^\||\|$/g, '')
				.split('|')
				.map(cell => cell.trim()),
		);
}

export function extractPptxTables(markdown: string): PptxTable[] {
	const tables: PptxTable[] = [];

	const lines = markdown.split(/\r?\n/);

	let slideNumber = 0;
	let slideTitle = '';
	let description = '';
	let chartHeading = false;

	for (let i = 0; i < lines.length; i++) {
		const line = lines[i].trim();

		const slideMatch = line.match(/^## Slide (\d+):\s*(.+)$/);

		if (slideMatch) {
			slideNumber = Number(slideMatch[1]);
			slideTitle = slideMatch[2].trim();
			description = '';
			chartHeading = false;
			continue;
		}

		if (line.startsWith('### Chart:')) {
			chartHeading = true;
			continue;
		}

		if (line.startsWith('### ')) {
			chartHeading = false;
			continue;
		}

		// Collect descriptive text before a table.
		if (line && !line.startsWith('|') && !line.startsWith('#')) {
			description = line;
		}

		// Detect Markdown table.
		if (!line.startsWith('|')) {
			continue;
		}

		const tableLines: string[] = [];

		while (i < lines.length && lines[i].trim().startsWith('|')) {
			tableLines.push(lines[i].trim());
			i++;
		}

		i--;

		// Skip chart-generated Markdown tables.
		if (chartHeading) {
			chartHeading = false;
			continue;
		}

		const parsedRows = parseTableRows(tableLines);

		if (parsedRows.length < 2) {
			continue;
		}

		const columns = parsedRows[0];

		const rows = parsedRows
			.slice(1)
			.map(row => columns.map((_, index) => parseCell(row[index] ?? '')));

		tables.push({
			slide_number: slideNumber,
			table_title: slideTitle,
			description,
			columns,
			rows,
		});

		description = '';
	}

	return tables;
}
