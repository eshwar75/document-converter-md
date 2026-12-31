// import path from 'node:path';
// import { execFile } from 'node:child_process';
// import { promisify } from 'node:util';
// import { IMAGE_OCR_SCRIPT, PYTHON_PATH } from '../adapters';
// import { PROCESS_CONFIG } from '../config/process.config';
// import { runImageOCR, runScannedPDFOCR } from '../adapters/paddle-ocr.adapter';

// const execFileAsync = promisify(execFile);

// export async function extractImageText(imagePath: string): Promise<string> {
// 	// const { stdout } = await execFileAsync(
// 	// 	PYTHON_PATH,
// 	// 	[IMAGE_OCR_SCRIPT, path.resolve(imagePath)],
// 	// 	{ maxBuffer: PROCESS_CONFIG.maxBuffer, encoding: PROCESS_CONFIG.encoding },
// 	// );

// 	const results = await runImageOCR(path.resolve(imagePath));
// 	// return results.map(page => page.text).join('\n\n');
// 	// return stdout.trim();
// 	return results.trim();
// }

// export async function extractScannedPDFText(pdfPath: string): Promise<string> {
// 	console.log(pdfPath, '-----pdfPath-------');
// 	const results = await runScannedPDFOCR(path.resolve(pdfPath));

// 	return results
// 		.map(page => `## Page ${page.page}\n\n${page.text}`)
// 		.join('\n\n');
// }

import path from 'node:path';
import {
	runImageOCR,
	runPPStructure,
	runPptxCharts,
	runScannedPDFOCR,
} from '../adapters';
import { PptxChart, PptxContent } from '../types';

export async function extractImageText(imagePath: string): Promise<string> {
	const results = await runImageOCR(path.resolve(imagePath));

	return results.trim();
}

export async function extractScannedPDFText(pdfPath: string): Promise<string> {
	const results = await runScannedPDFOCR(path.resolve(pdfPath));

	return results
		.map(page => `## Page ${page.page}\n\n${page.text}`)
		.join('\n\n');
}

export async function extractPPStructure(inputPath: string): Promise<string> {
	const result = await runPPStructure(path.resolve(inputPath));

	if (typeof result.content.text !== 'string') {
		throw new TypeError(
			`Expected Markdown string, received ${typeof result.content.text}`,
		);
	}

	return result.content.text.trim();
}

export async function extractPptxCharts(file: string): Promise<PptxContent> {
	const results = await runPptxCharts(path.resolve(file));

	return results as PptxContent;
}
