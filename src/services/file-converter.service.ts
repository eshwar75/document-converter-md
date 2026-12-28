import fs from 'node:fs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { PDFDocument } from 'pdf-lib';
import {
	ConversionEngine,
	ConversionFormat,
	ConversionStatus,
	IMAGE_EXTENSION_SET,
	OutputFormat,
} from '../constants';
import { extractImageText } from './ocr.service';
import { TEXT_ENCODINGS } from '../config';
import { ConvertedDocument } from '../types';
import { extractFile } from '../adapters';

const INPUT_DIR = path.resolve('input');
const OUTPUT_DIR = path.resolve('output');

const MARKITDOWN_DIR = path.join(OUTPUT_DIR, OutputFormat.MARKDOWN);
const JSON_DIR = path.join(OUTPUT_DIR, OutputFormat.JSON);

// Convert file using MarkItDown CLI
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

	// Create output directories
	fs.mkdirSync(path.dirname(markdownFile), {
		recursive: true,
	});

	fs.mkdirSync(path.dirname(jsonFile), {
		recursive: true,
	});

	try {
		let markdown;

		const isImage = IMAGE_EXTENSION_SET.has(fileExtension);
		const isPdf = fileExtension === '.pdf';
		let totalPages: number = 0;

		if (isPdf) {
			const fileBuffer = await readFile(file);
			const pdf = await PDFDocument.load(fileBuffer);
			totalPages = pdf.getPageCount();
		}

		if (isImage) {
			// Extract text using PaddleOCR
			markdown = await extractImageText(file);
		} else {
			// Convert documents using MarkItDown
			markdown = await extractFile(file);
		}

		// Save Markdown output
		fs.writeFileSync(markdownFile, markdown, TEXT_ENCODINGS.UTF8);

		// Save JSON output
		const jsonData: ConvertedDocument = {
			metadata: {
				source: relativePath,
				filename: inputFilename,
				file_type: fileExtension,
				total_pages: totalPages ?? 0,
				conversion_format: ConversionFormat.MARKDOWN,
				conversion_status: ConversionStatus.COMPLETED,
				conversion_engine: isImage
					? ConversionEngine.PADDLEOCR
					: ConversionEngine.MARKITDOWN,
			},
			content: {
				format: ConversionFormat.MARKDOWN,
				text: markdown,
			},
		};

		fs.writeFileSync(
			jsonFile,
			JSON.stringify(jsonData, null, 2),
			TEXT_ENCODINGS.UTF8,
		);

		console.log(`Converted: ${file}`);
		console.log(`Engine: ${isImage ? 'PaddleOCR' : 'MarkItDown'}`);
		console.log(`Markdown: ${markdownFile}`);
		console.log(`JSON: ${jsonFile}`);

		return true;
	} catch (error) {
		const message = error instanceof Error ? error.message : String(error);

		console.error(`Failed: ${file} | ${message}`);
		return false;
	}
}
