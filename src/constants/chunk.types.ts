export type ChunkContentType = 'text' | 'table' | 'mixed';

export interface DocumentChunk {
	document_id: string;
	chunk_id: string;
	chunk_index: number;
	slide_number?: number;
	section: string;
	content_type: ChunkContentType;
	content: string;
}

export interface ChunkOptions {
	maxTableRows: number;
	maxCharacters: number;
}

export const DEFAULT_CHUNK_OPTIONS: ChunkOptions = {
	maxTableRows: 20,
	maxCharacters: 3000,
};
