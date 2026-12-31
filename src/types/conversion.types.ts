import type {
	ConversionEngine,
	ConversionFormat,
	ConversionStatus,
} from '../constants';

export interface ConvertedDocument {
	metadata: {
		source: string;
		filename: string;
		file_type: string;
		total_pages: number;
		total_slides: number;
		conversion_format: ConversionFormat;
		conversion_status: ConversionStatus;
		conversion_engine: ConversionEngine;
	};

	content: {
		format: ConversionFormat;
		text: string;
	};
}
