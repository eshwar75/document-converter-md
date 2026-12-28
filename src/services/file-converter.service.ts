import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import {
	ConversionEngine,
	ConversionFormat,
	ConversionStatus,
	IMAGE_EXTENSION_SET,
} from '../constants';
import { extractText } from './ocr.service';
import { PROCESS_CONFIG } from '../config';
import { ConvertedDocument } from '../types';

const execFileAsync = promisify(execFile);

const INPUT_DIR = path.resolve('input');
const OUTPUT_DIR = path.resolve('output');

const MARKITDOWN_DIR = path.join(OUTPUT_DIR, 'markitdown');
const JSON_DIR = path.join(OUTPUT_DIR, 'json');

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

		if (isImage) {
			// Extract text using PaddleOCR
			markdown = await extractText(file);
		} else {
			// Convert documents using MarkItDown
			const { stdout } = await execFileAsync('markitdown', [file], {
				maxBuffer: PROCESS_CONFIG.maxBuffer,
				encoding: PROCESS_CONFIG.encoding,
			});

			markdown = stdout;
		}

		// Save Markdown output
		fs.writeFileSync(markdownFile, markdown, 'utf8');

		// Save JSON output
		const jsonData: ConvertedDocument = {
			metadata: {
				source: relativePath,
				filename: inputFilename,
				file_type: fileExtension,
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

		fs.writeFileSync(jsonFile, JSON.stringify(jsonData, null, 2), 'utf8');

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
