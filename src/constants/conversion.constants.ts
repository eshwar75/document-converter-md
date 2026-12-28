export const ConversionStatus = {
	COMPLETED: 'completed',
	FAILED: 'failed',
} as const;

export const ConversionEngine = {
	MARKITDOWN: 'markitdown',
	PADDLEOCR: 'paddleocr',
} as const;

export const ConversionFormat = {
	MARKDOWN: 'markdown',
} as const;

export type ConversionStatus =
	(typeof ConversionStatus)[keyof typeof ConversionStatus];

export type ConversionEngine =
	(typeof ConversionEngine)[keyof typeof ConversionEngine];

export type ConversionFormat =
	(typeof ConversionFormat)[keyof typeof ConversionFormat];
