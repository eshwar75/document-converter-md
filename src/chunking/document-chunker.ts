import { chunkMarkdownTable } from './table-chunker';
import { chunkText } from './semantic-chunker';
import {
	ChunkOptions,
	DEFAULT_CHUNK_OPTIONS,
	DocumentChunk,
} from '../constants';
import { normalizeDocumentSections, splitDocumentSections } from '../utils';

interface Slide {
	slide_number: number;
	section: string;
	content: string;
}

function extractSlides(markdown: string): Slide[] {
	const normalizedMarkdown = normalizeDocumentSections(markdown);
	const sections = splitDocumentSections(normalizedMarkdown);

	const slides: Slide[] = [];

	for (let i = 1; i < sections.length; i += 4) {
		const sectionNumber = Number(sections[i + 1]);
		const section = sections[i + 2].trim();
		const content = sections[i + 3]?.trim() ?? '';

		if (!content) continue;

		slides.push({
			slide_number: sectionNumber,
			section,
			content,
		});
	}

	return slides;
}

function getContentType(content: string): 'text' | 'table' | 'mixed' {
	const hasTable = /^\|.*\|$/m.test(content);

	const hasText = content
		.split('\n')
		.some(line => line.trim() && !line.trim().startsWith('|'));

	if (hasTable && hasText) return 'mixed';

	return hasTable ? 'table' : 'text';
}

function splitSlideContent(content: string, options: ChunkOptions) {
	const lines = content.split('\n');

	const parts: {
		type: 'text' | 'table';
		content: string;
		data_type?: 'chart';
		chart_title?: string;
	}[] = [];

	let textBuffer: string[] = [];
	let tableBuffer: string[] = [];
	let isTable = false;
	let pendingChartTitle: string | undefined;

	const flushText = () => {
		const text = textBuffer.join('\n').trim();

		if (text) {
			parts.push({
				type: 'text',
				content: text,
			});
		}

		textBuffer = [];
	};

	const flushTable = () => {
		const table = tableBuffer.join('\n').trim();

		if (table) {
			parts.push({
				type: 'table',
				content: table,
				...(pendingChartTitle && {
					data_type: 'chart' as const,
					chart_title: pendingChartTitle,
				}),
			});
		}

		tableBuffer = [];
		pendingChartTitle = undefined;
	};

	for (const line of lines) {
		const chartMatch = line.match(/^### Chart:\s*(.+)$/i);
		const isTableRow = /^\s*\|.*\|\s*$/.test(line);

		if (chartMatch) {
			if (isTable) {
				flushTable();
				isTable = false;
			}

			flushText();

			pendingChartTitle = chartMatch[1].trim();
			continue;
		}

		if (isTableRow) {
			if (!isTable) {
				flushText();
				isTable = true;
			}

			tableBuffer.push(line);
		} else {
			if (isTable) {
				flushTable();
				isTable = false;
			}

			textBuffer.push(line);
		}
	}

	if (isTable) {
		flushTable();
	} else {
		flushText();
	}

	return parts.flatMap(part => {
		const chunks =
			part.type === 'table'
				? chunkMarkdownTable(part.content, options.maxTableRows)
				: chunkText(part.content, options.maxCharacters);

		return chunks.map(chunk => ({
			content_type: part.type,
			content: chunk,
			...(part.data_type && {
				data_type: part.data_type,
			}),
			...(part.chart_title && {
				chart_title: part.chart_title,
			}),
		}));
	});
}

export function chunkDocument(
	markdown: string,
	documentId: string,
	options: ChunkOptions = DEFAULT_CHUNK_OPTIONS,
): DocumentChunk[] {
	const slides = extractSlides(markdown);

	const chunks: DocumentChunk[] = [];

	for (const slide of slides) {
		const slideChunks = splitSlideContent(slide.content, options);

		for (const chunk of slideChunks) {
			const chunkIndex = chunks.length + 1;

			chunks.push({
				document_id: documentId,
				chunk_id: `${documentId}_chunk_${String(chunkIndex).padStart(3, '0')}`,
				chunk_index: chunkIndex,
				slide_number: slide.slide_number,
				section: slide.section,
				content_type: chunk.content_type,
				content: chunk.content,
				...('data_type' in chunk && {
					data_type: chunk.data_type,
				}),
				...('chart_title' in chunk && {
					chart_title: chunk.chart_title,
				}),
			});
		}
	}

	return chunks;
}
