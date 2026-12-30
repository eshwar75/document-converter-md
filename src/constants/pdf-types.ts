export const PDF_TYPE = {
	TEXT: 'text',
	SCANNED: 'scanned',
	MIXED: 'mixed',
} as const;

export type PdfType = (typeof PDF_TYPE)[keyof typeof PDF_TYPE];

export interface PDFDetectionResult {
	pdf_type: PdfType;
	pages: {
		page: number;
		has_text: boolean;
		text_length: number;
	}[];
}
