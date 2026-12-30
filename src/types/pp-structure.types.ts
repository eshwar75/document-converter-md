export interface PPStructureResult {
	metadata: {
		filename: string;
		file_type: string;
		total_pages: number;
		conversion_engine: string;
		conversion_format: string;
	};
	content: {
		format: string;
		text: string;
		pages: Array<{
			page: number;
			data: Record<string, unknown>;
		}>;
	};
}
