// import { readFile, mkdir, writeFile } from 'node:fs/promises';
// import path from 'node:path';
// import { PDFDocument } from 'pdf-lib';
// import {
// 	ConversionEngine,
// 	ConversionFormat,
// 	ConversionStatus,
// 	IMAGE_EXTENSION_SET,
// } from '../constants';
// import { extractImageText, extractScannedPDFText } from './ocr.service';
// import {
// 	FAILED_DIR,
// 	INPUT_DIR,
// 	JSON_DIR,
// 	MARKITDOWN_DIR,
// 	TEXT_ENCODINGS,
// } from '../config';
// import { ConvertedDocument } from '../types';
// import { extractFile } from '../adapters';

// // Convert file using MarkItDown CLI
// export async function convertFile(file: string): Promise<boolean> {
// 	const relativePath = path.relative(INPUT_DIR, file);
// 	const inputFilename = path.basename(file);
// 	const fileExtension = path.extname(inputFilename).toLowerCase();

// 	const markdownFile = path.join(
// 		MARKITDOWN_DIR,
// 		relativePath.replace(/\.[^.]+$/, '.md'),
// 	);

// 	const jsonFile = path.join(
// 		JSON_DIR,
// 		relativePath.replace(/\.[^.]+$/, '.json'),
// 	);

// 	// Create output directories
// 	await mkdir(path.dirname(markdownFile), { recursive: true });

// 	await mkdir(path.dirname(jsonFile), { recursive: true });

// 	const isImage = IMAGE_EXTENSION_SET.has(fileExtension);

// 	try {
// 		let markdown;

// 		const isPdf = fileExtension === '.pdf';
// 		let totalPages: number = 0;

// 		if (isPdf) {
// 			const fileBuffer = await readFile(file);
// 			const pdf = await PDFDocument.load(fileBuffer);
// 			totalPages = pdf.getPageCount();
// 		}

// 		if (isImage) {
// 			// Extract text using PaddleOCR
// 			markdown = await extractImageText(file);
// 		} else if (isPdf) {
// 			markdown = await extractScannedPDFText(file);
// 		} else {
// 			// Convert documents using MarkItDown
// 			markdown = await extractFile(file);
// 		}

// 		console.log('markdown-------------', markdown);

// 		// Save Markdown output
// 		await writeFile(markdownFile, markdown, TEXT_ENCODINGS.UTF8);

// 		// Save JSON output
// 		const jsonData: ConvertedDocument = {
// 			metadata: {
// 				source: relativePath,
// 				filename: inputFilename,
// 				file_type: fileExtension,
// 				total_pages: totalPages,
// 				conversion_format: ConversionFormat.MARKDOWN,
// 				conversion_status: ConversionStatus.COMPLETED,
// 				conversion_engine: isImage
// 					? ConversionEngine.PADDLEOCR
// 					: ConversionEngine.MARKITDOWN,
// 			},
// 			content: {
// 				format: ConversionFormat.MARKDOWN,
// 				text: markdown,
// 			},
// 		};

// 		await writeFile(
// 			jsonFile,
// 			JSON.stringify(jsonData, null, 2),
// 			TEXT_ENCODINGS.UTF8,
// 		);

// 		console.log(`Converted: ${file}`);
// 		console.log(`Engine: ${isImage ? 'PaddleOCR' : 'MarkItDown'}`);
// 		console.log(`Markdown: ${markdownFile}`);
// 		console.log(`JSON: ${jsonFile}`);

// 		return true;
// 	} catch (error) {
// 		const message = error instanceof Error ? error.message : String(error);

// 		try {
// 			const failedFile = path.join(
// 				FAILED_DIR,
// 				relativePath.replace(/\.[^.]+$/, '.json'),
// 			);

// 			console.log('markdown-------------', failedFile);

// 			await mkdir(path.dirname(failedFile), { recursive: true });

// 			await writeFile(
// 				failedFile,
// 				JSON.stringify(
// 					{
// 						metadata: {
// 							source: relativePath,
// 							filename: inputFilename,
// 							file_type: fileExtension,
// 							conversion_status: ConversionStatus.FAILED,
// 							conversion_engine: isImage
// 								? ConversionEngine.PADDLEOCR
// 								: ConversionEngine.MARKITDOWN,
// 						},
// 						error: message,
// 					},
// 					null,
// 					2,
// 				),
// 				TEXT_ENCODINGS.UTF8,
// 			);
// 		} catch (reportError) {
// 			console.error('Failed to save error report:', reportError);
// 		}

// 		console.error(`Failed: ${file} | ${message}`);

// 		return false;
// 	}
// }

import { readFile, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { PDFDocument } from 'pdf-lib';
import {
	ConversionEngine,
	ConversionFormat,
	ConversionStatus,
	IMAGE_EXTENSION_SET,
	PDF_TYPE,
} from '../constants';
import { extractImageText, extractScannedPDFText } from './ocr.service';
import {
	FAILED_DIR,
	INPUT_DIR,
	JSON_DIR,
	MARKITDOWN_DIR,
	TEXT_ENCODINGS,
} from '../config';
import { ConvertedDocument } from '../types';
import { detectPDFType, extractFile } from '../adapters';

export async function convertFile(file: string): Promise<boolean> {
	const relativePath = path.relative(INPUT_DIR, file);
	const inputFilename = path.basename(file);
	const fileExtension = path.extname(inputFilename).toLowerCase();

	const markdownFile = path.join(
		MARKITDOWN_DIR,
		relativePath.replace(/\.[^.]+$/, '.md'),
	);

	const jsonFile = path.join(
		JSON_DIR,
		relativePath.replace(/\.[^.]+$/, '.json'),
	);

	const isImage = IMAGE_EXTENSION_SET.has(fileExtension);
	const isPdf = fileExtension === '.pdf';

	const conversionEngine =
		isImage || isPdf ? ConversionEngine.PADDLEOCR : ConversionEngine.MARKITDOWN;

	try {
		await mkdir(path.dirname(markdownFile), { recursive: true });
		await mkdir(path.dirname(jsonFile), { recursive: true });

		let markdown = '';
		let totalPages = 0;

		if (isPdf) {
			const fileBuffer = await readFile(file);
			const pdf = await PDFDocument.load(fileBuffer);
			totalPages = pdf.getPageCount();
		}

		if (isImage) {
			markdown = await extractImageText(file);
		} else if (isPdf) {
			const detection = await detectPDFType(file);

			if (detection.pdf_type === PDF_TYPE.TEXT) {
				console.log('text-----');
				markdown = await extractFile(file);
			} else if (detection.pdf_type === PDF_TYPE.SCANNED) {
				console.log('scanned-----');

				markdown = await extractScannedPDFText(file);
			} else {
				// Mixed PDF: handle each page separately.
				console.log('future implentations');
				// markdown = await extractMixedPDFText(file, detection);
			}
		} else {
			markdown = await extractFile(file);
		}

		await writeFile(markdownFile, markdown, TEXT_ENCODINGS.UTF8);

		const jsonData: ConvertedDocument = {
			metadata: {
				source: relativePath,
				filename: inputFilename,
				file_type: fileExtension,
				total_pages: totalPages,
				conversion_format: ConversionFormat.MARKDOWN,
				conversion_status: ConversionStatus.COMPLETED,
				conversion_engine: conversionEngine,
			},
			content: {
				format: ConversionFormat.MARKDOWN,
				text: markdown,
			},
		};

		await writeFile(
			jsonFile,
			JSON.stringify(jsonData, null, 2),
			TEXT_ENCODINGS.UTF8,
		);

		console.log(`Converted: ${file}`);
		console.log(`Engine: ${conversionEngine}`);
		console.log(`Markdown: ${markdownFile}`);
		console.log(`JSON: ${jsonFile}`);

		return true;
	} catch (error) {
		const message = error instanceof Error ? error.message : String(error);

		try {
			const failedFile = path.join(
				FAILED_DIR,
				relativePath.replace(/\.[^.]+$/, '.json'),
			);

			await mkdir(path.dirname(failedFile), { recursive: true });

			await writeFile(
				failedFile,
				JSON.stringify(
					{
						metadata: {
							source: relativePath,
							filename: inputFilename,
							file_type: fileExtension,
							conversion_status: ConversionStatus.FAILED,
							conversion_engine: conversionEngine,
						},
						error: message,
					},
					null,
					2,
				),
				TEXT_ENCODINGS.UTF8,
			);
		} catch (reportError) {
			console.error('Failed to save error report:', reportError);
		}

		console.error(`Failed: ${file} | ${message}`);

		return false;
	}
}
