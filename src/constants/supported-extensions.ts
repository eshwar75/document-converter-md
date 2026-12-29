export const SUPPORTED_EXTENSIONS = [
	'.pdf',
	'.docx',
	'.pptx',
	'.xlsx',
	'.xls',
	'.html',
	'.htm',
	'.csv',
	'.json',
	'.png',
	'.jpg',
	'.jpeg',
	'.wav',
	'.mp3',
] as const;

export type SupportedExtension = (typeof SUPPORTED_EXTENSIONS)[number];

export const SUPPORTED_EXTENSION_SET: ReadonlySet<string> = new Set(
	SUPPORTED_EXTENSIONS,
);
