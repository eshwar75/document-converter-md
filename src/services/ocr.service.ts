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
import { runImageOCR, runScannedPDFOCR } from '../adapters/paddle-ocr.adapter';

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
