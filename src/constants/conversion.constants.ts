export const ConversionStatus = {
	COMPLETED: 'completed',
	FAILED: 'failed',
} as const;

export const ConversionEngine = {
	MARKITDOWN: 'markitdown',
	PADDLEOCR: 'paddleocr',
	PP_STRUCTURE: 'pp-structure-v3',
	JSON: 'json',
} as const;

export const ConversionFormat = {
	MARKDOWN: 'markdown',
} as const;

export const OutputFormat = {
	MARKDOWN: 'markitdown',
	JSON: 'json',
	FAILED: 'failed',
	CHUNKS: 'chunks',
} as const;

export const ConversionCommand = {
	MARKITDOWN: 'markitdown',
} as const;

export type ConversionStatus =
	(typeof ConversionStatus)[keyof typeof ConversionStatus];

export type ConversionEngine =
	(typeof ConversionEngine)[keyof typeof ConversionEngine];

export type ConversionFormat =
	(typeof ConversionFormat)[keyof typeof ConversionFormat];

export type OutputFormat = (typeof OutputFormat)[keyof typeof OutputFormat];
