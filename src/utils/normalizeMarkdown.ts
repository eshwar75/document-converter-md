export function normalizePptxMarkdown(markdown: string): string {
	return markdown.replace(
		/<!--\s*Slide number:\s*(\d+)\s*-->\s*\n(#{1,6})\s+(.+)/g,
		(_, number, _heading, title) => `## Slide ${number}: ${title.trim()}`,
	);
}

export function splitPptxSlides(markdown: string): string[] {
	return markdown.split(/^## Slide (\d+): (.+)$/gm);
}

// export function normalizeDocumentSections(markdown: string): string {
// 	return markdown.replace(
// 		/<!--\s*([\w\s-]+?):\s*(\d+)\s*-->\s*\r?\n(?:#{1,6}\s*)?(.+)/g,
// 		(_, sectionType, number, title) =>
// 			`## ${sectionType.trim()} ${number}: ${title.trim()}`,
// 	);
// }

// export function normalizeDocumentSections(markdown: string): string {
// 	return markdown
// 		.replace(
// 			/<!--\s*Slide number:\s*(\d+)\s*-->\s*\r?\n(?:#{1,6}\s*)?(.+)/g,
// 			(_, number, title) => `## Slide ${number}: ${title.trim()}`,
// 		)
// 		.replace(
// 			/^## Slide number\s+(\d+):\s*(.+)$/gm,
// 			(_, number, title) => `## Slide ${number}: ${title.trim()}`,
// 		);
// }

export function normalizeDocumentSections(markdown: string): string {
	return markdown
		.replace(
			/<!--\s*([\w\s-]+?):\s*(\d+)\s*-->\s*\r?\n(?:#{1,6}\s*)?(.+)/g,
			(_, sectionType, number, title) =>
				`## ${sectionType.trim()} ${number}: ${title.trim()}`,
		)
		.replace(
			/^## ([\w\s-]+?) number (\d+):\s*(.+)$/gm,
			(_, sectionType, number, title) =>
				`## ${sectionType.trim()} ${number}: ${title.trim()}`,
		);
}

export function splitDocumentSections(markdown: string): string[] {
	return markdown.split(/^## ([\w\s-]+?) (\d+): (.+)$/gm);
}

// export function normalizeMarkdown(markdown: string): string {
// 	return markdown.replace(/(\|[^\n]*\|)(?=[^\n])/g, '$1\n');
// }

// export function normalizeMarkdown(markdown: string): string {
// 	return (
// 		markdown
// 			.replace(/\r\n/g, '\n')
// 			// Separate text attached to the final table row.
// 			.replace(/^(\|[^\n]*\|)([ \t]*)([A-Za-z][^\n]*)$/gm, '$1\n\n$3')
// 			.replace(/\n{3,}/g, '\n\n')
// 			.trim()
// 	);
// }

export function normalizeMarkdown(markdown: string): string {
	return markdown
		.replace(/\r\n/g, '\n')
		.replace(/(\|\s*)(Key message:)/g, '$1\n\n$2')
		.replace(/\n{3,}/g, '\n\n')
		.trim();
}
// export function normalizeMarkdown(markdown: string): string {
// 	// return (
// 	// 	markdown
// 	// 		.replace(/\r\n/g, '\n')
// 	// 		// Add a newline when text is attached to a table's final row.
// 	// 		.replace(/(\|[^|\n]*(?:\|[^|\n]*)+\|)(?=[^\s|\n])/g, '$1\n\n')
// 	// 		.replace(/\n{3,}/g, '\n\n')
// 	// 		.trim()
// 	// );
// 	// return markdown
// 	// 	.replace(/\r\n/g, '\n')
// 	// 	.replace(/^(\|[\s:|-]+)\n\s*(---\|)$/gm, '$1$2')
// 	// 	.trim();
// 	return markdown
// 		.replace(/\r\n/g, '\n')
// 		.replace(/^(\s*\|.*\|)(?=[^\s|])/gm, '$1\n\n')
// 		.replace(/\n{3,}/g, '\n\n')
// 		.trim();
// }

// export function normalizeMarkdownTables(markdown: string): string {
// 	const lines = markdown.split(/\r?\n/);
// 	const result: string[] = [];

// 	let inTable = false;

// 	for (const line of lines) {
// 		const trimmed = line.trim();

// 		if (trimmed.startsWith('|')) {
// 			if (inTable && result.length > 0) {
// 				const previous = result[result.length - 1].trim();

// 				// Join a wrapped table row when the previous line
// 				// is not a Markdown separator.
// 				if (
// 					!/^\|[\s:|-]+\|$/.test(previous) &&
// 					!/^\|[\s:|-]+\|$/.test(trimmed)
// 				) {
// 					result[result.length - 1] += ` ${trimmed.replace(/^\|/, '')}`;
// 					continue;
// 				}
// 			}

// 			result.push(trimmed);
// 			inTable = true;
// 			continue;
// 		}

// 		if (inTable && trimmed && !trimmed.startsWith('|')) {
// 			inTable = false;
// 		}

// 		result.push(line);
// 	}

// 	return result.join('\n');
// }

// export function normalizeTableRows(
// 	rows: (string | number | null)[][],
// ): string[][] {
// 	return rows.map(row => row.map(value => String(value ?? '').trim()));
// }

export function normalizeTableRows(
	rows: (string | number | null)[][],
): string[][] {
	return rows.map(row => row.map(value => String(value ?? '').trim()));
}
