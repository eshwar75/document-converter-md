export function chunkMarkdownTable(table: string, maxRows = 20): string[] {
	const lines = table.split('\n').filter(line => line.trim().startsWith('|'));

	if (lines.length < 3) {
		return [table];
	}

	const header = lines[0];
	const separator = lines[1];
	const rows = lines.slice(2);

	const chunks: string[] = [];

	for (let i = 0; i < rows.length; i += maxRows) {
		const rowGroup = rows.slice(i, i + maxRows);

		chunks.push([header, separator, ...rowGroup].join('\n'));
	}

	return chunks;
}
