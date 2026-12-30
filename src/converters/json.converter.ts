import { readFile } from 'node:fs/promises';

function formatValue(value: unknown): string {
	if (value === null) return 'null';

	if (typeof value === 'string') {
		return value;
	}

	return String(value);
}

function jsonToMarkdown(data: unknown): string {
	if (data === null) return 'null';

	if (Array.isArray(data)) {
		if (data.length === 0) return '';

		// Array of objects → Markdown table
		if (
			data.every(
				item =>
					item !== null && typeof item === 'object' && !Array.isArray(item),
			)
		) {
			const records = data as Record<string, unknown>[];
			const keys = [...new Set(records.flatMap(Object.keys))];

			const escapeCell = (value: unknown) =>
				String(value ?? '')
					.replace(/\|/g, '\\|')
					.replace(/\r?\n/g, ' ');

			return [
				`| ${keys.join(' | ')} |`,
				`| ${keys.map(() => '---').join(' | ')} |`,
				...records.map(
					record =>
						`| ${keys.map(key => escapeCell(record[key])).join(' | ')} |`,
				),
			].join('\n');
		}

		// Array of primitive values → bullet list
		if (data.every(item => item === null || typeof item !== 'object')) {
			return data.map(item => `- ${item ?? 'null'}`).join('\n');
		}

		return data.map(item => `- ${jsonToMarkdown(item)}`).join('\n');
	}

	if (typeof data === 'object') {
		const scalarFields: string[] = [];
		const sections: string[] = [];

		for (const [key, value] of Object.entries(data)) {
			const title = key
				.replace(/_/g, ' ')
				.replace(/\b\w/g, char => char.toUpperCase());

			// Company → Main heading
			if (key === 'company' && typeof value === 'string') {
				scalarFields.unshift(`# ${value}`);
				continue;
			}

			// Simple values → Metadata
			if (value === null || typeof value !== 'object') {
				scalarFields.push(`**${title}:** ${formatValue(value)}`);
				continue;
			}

			// Arrays and nested objects → Sections
			const content = jsonToMarkdown(value);

			if (content) {
				sections.push(`## ${title}\n\n${content}`);
			}
		}

		return [scalarFields.join('\n'), ...sections].filter(Boolean).join('\n\n');
	}

	return String(data);
}

export async function convertJsonToMarkdown(file: string): Promise<string> {
	const content = await readFile(file, 'utf-8');

	let data: unknown;

	try {
		data = JSON.parse(content);
	} catch {
		throw new Error('Invalid JSON file.');
	}

	return jsonToMarkdown(data);
}
