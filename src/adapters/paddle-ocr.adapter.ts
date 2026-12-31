import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { PROCESS_CONFIG } from '../config';
import {
	IMAGE_OCR_SCRIPT,
	PDF_DETECTOR_SCRIPT,
	PP_STRUCTURE_SCRIPT,
	PPTX_CHARTS_SCRIPT,
	PYTHON_PATH,
	PYTHON_SERVICES_DIR,
	PYTHON_SOURCE_DIR,
	SCANNED_PDF_OCR_SCRIPT,
} from './python.adapter';
import { OCRPage, PPStructureResult, PptxContent } from '../types';
import { PDFDetectionResult } from '../constants';
import { PptxChart } from '../types';

const execFileAsync = promisify(execFile);

// async function executeOCR(
// 	script: string,
// 	inputPath: string,
// ): Promise<OCRPage[] | string> {
// 	try {
// 		const { stdout } = await execFileAsync(PYTHON_PATH, [script, inputPath], {
// 			maxBuffer: PROCESS_CONFIG.maxBuffer,
// 			encoding: PROCESS_CONFIG.encoding,
// 		});

// 		return JSON.parse(stdout) as OCRPage[];
// 	} catch (error: any) {
// 		console.error('Python OCR execution failed');
// 		console.error('Exit code:', error.code);
// 		console.error('Signal:', error.signal);
// 		console.error('stdout:', error.stdout);
// 		console.error('stderr:', error.stderr);

// 		throw new Error(`OCR failed: ${error.stderr || error.message}`);
// 	}
// }

// export async function runImageOCR(inputPath: string): Promise<string> {
// 	return executeOCR(IMAGE_OCR_SCRIPT, inputPath);
// }

// export async function runScannedPDFOCR(inputPath: string): Promise<OCRPage[]> {
// 	return executeOCR(SCANNED_PDF_OCR_SCRIPT, inputPath);
// }

// async function executeOCR<T>(script: string, inputPath: string): Promise<T> {
// 	try {
// 		const { stdout } = await execFileAsync(PYTHON_PATH, [script, inputPath], {
// 			maxBuffer: PROCESS_CONFIG.maxBuffer,
// 			encoding: PROCESS_CONFIG.encoding,
// 		});

// 		return JSON.parse(stdout) as T;
// 	} catch (error: unknown) {
// 		const err = error as {
// 			code?: number;
// 			signal?: string;
// 			stdout?: string;
// 			stderr?: string;
// 			message?: string;
// 		};

// 		console.error('Python OCR execution failed');
// 		console.error('Exit code:', err.code);
// 		console.error('Signal:', err.signal);
// 		console.error('stdout:', err.stdout);
// 		console.error('stderr:', err.stderr);

// 		throw new Error(`OCR failed: ${err.stderr || err.message}`);
// 	}
// }

// export async function runImageOCR(inputPath: string): Promise<string> {
// 	return executeOCR<string>(IMAGE_OCR_SCRIPT, inputPath);
// }

// export async function runScannedPDFOCR(inputPath: string): Promise<OCRPage[]> {
// 	return executeOCR<OCRPage[]>(SCANNED_PDF_OCR_SCRIPT, inputPath);
// }

// async function executeOCR(script: string, inputPath: string): Promise<string> {
// 	try {
// 		const { stdout } = await execFileAsync(PYTHON_PATH, [script, inputPath], {
// 			maxBuffer: PROCESS_CONFIG.maxBuffer,
// 			encoding: PROCESS_CONFIG.encoding,
// 		});

// 		return stdout.trim();
// 	} catch (error: unknown) {
// 		const err = error as {
// 			code?: number;
// 			signal?: string;
// 			stdout?: string;
// 			stderr?: string;
// 			message?: string;
// 		};

// 		console.error('Python OCR execution failed');
// 		console.error('Exit code:', err.code);
// 		console.error('Signal:', err.signal);
// 		console.error('stdout:', err.stdout);
// 		console.error('stderr:', err.stderr);

// 		throw new Error(`OCR failed: ${err.stderr || err.message}`);
// 	}
// }

// export async function runImageOCR(inputPath: string): Promise<string> {
// 	return executeOCR(IMAGE_OCR_SCRIPT, inputPath);
// }

// export async function runScannedPDFOCR(inputPath: string): Promise<OCRPage[]> {
// 	const stdout = await executeOCR(SCANNED_PDF_OCR_SCRIPT, inputPath);

// 	return JSON.parse(stdout) as OCRPage[];
// }

async function executeOCR(script: string, inputPath: string): Promise<string> {
	try {
		const { stdout } = await execFileAsync(PYTHON_PATH, [script, inputPath], {
			cwd: PYTHON_SERVICES_DIR,
			maxBuffer: PROCESS_CONFIG.maxBuffer,
			encoding: PROCESS_CONFIG.encoding,
			env: {
				...process.env,
				PYTHONPATH: PYTHON_SOURCE_DIR,
			},
		});

		return stdout.trim();
	} catch (error: unknown) {
		const err = error as {
			code?: number;
			signal?: string;
			stdout?: string;
			stderr?: string;
			message?: string;
		};

		console.error('Python OCR execution failed');
		console.error('Exit code:', err.code);
		console.error('Signal:', err.signal);
		console.error('stdout:', err.stdout);
		console.error('stderr:', err.stderr);

		throw new Error(`OCR failed: ${err.stderr || err.message}`);
	}
}

export async function runImageOCR(inputPath: string): Promise<string> {
	return executeOCR(IMAGE_OCR_SCRIPT, inputPath);
}

export async function runScannedPDFOCR(inputPath: string): Promise<OCRPage[]> {
	const stdout = await executeOCR(SCANNED_PDF_OCR_SCRIPT, inputPath);

	return JSON.parse(stdout) as OCRPage[];
}

export async function detectPDFType(
	inputPath: string,
): Promise<PDFDetectionResult> {
	const stdout = await executeOCR(PDF_DETECTOR_SCRIPT, inputPath);

	return JSON.parse(stdout) as PDFDetectionResult;
}

export async function runPPStructure(
	inputPath: string,
): Promise<PPStructureResult> {
	const stdout = await executeOCR(PP_STRUCTURE_SCRIPT, inputPath);

	return JSON.parse(stdout) as PPStructureResult;
}

export async function runPptxCharts(inputPath: string): Promise<PptxContent> {
	const stdout = await executeOCR(PPTX_CHARTS_SCRIPT, inputPath);

	return JSON.parse(stdout) as PptxContent;
}
