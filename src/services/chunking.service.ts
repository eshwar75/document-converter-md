import { readFile, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

import { chunkDocument } from '../chunking/document-chunker';

import { CHUNK_DIR, TEXT_ENCODINGS } from '../config';

export async function processDocumentChunks(
	markdownFile: string,
	documentId: string,
): Promise<void> {
	const markdown = await readFile(markdownFile, TEXT_ENCODINGS.UTF8);

	const chunks = chunkDocument(markdown, documentId);

	const outputFile = path.join(CHUNK_DIR, `${documentId}.json`);

	await mkdir(path.dirname(outputFile), { recursive: true });

	await writeFile(
		outputFile,
		JSON.stringify(chunks, null, 2),
		TEXT_ENCODINGS.UTF8,
	);

	console.log(`Chunks generated: ${chunks.length}`);
	console.log(`Chunk output: ${outputFile}`);
}
