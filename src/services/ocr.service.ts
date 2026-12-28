// import path from 'node:path';
// import { fileURLToPath } from 'node:url';
// import { execFile } from 'node:child_process';
// import { promisify } from 'node:util';

// const execFileAsync = promisify(execFile);

// const __filename = fileURLToPath(import.meta.url);
// const __dirname = path.dirname(__filename);

// const PYTHON_PATH = path.resolve(__dirname, '../../python/.venv/bin/python');

// const OCR_SCRIPT = path.resolve(
// 	__dirname,
// 	'../../python/src/ocr/ocr_service.py',
// );

// export async function extractText(imagePath: string): Promise<string> {
// 	const { stdout } = await execFileAsync(PYTHON_PATH, [OCR_SCRIPT, imagePath], {
// 		maxBuffer: 10 * 1024 * 1024,
// 		encoding: 'utf8',
// 	});

// 	return stdout.trim();
// }

import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { OCR_SCRIPT, PYTHON_PATH } from '../adapters';
import { PROCESS_CONFIG } from '../config/process.config';

const execFileAsync = promisify(execFile);

export async function extractText(imagePath: string): Promise<string> {
	const { stdout } = await execFileAsync(
		PYTHON_PATH,
		[OCR_SCRIPT, path.resolve(imagePath)],
		{ maxBuffer: PROCESS_CONFIG.maxBuffer, encoding: PROCESS_CONFIG.encoding },
	);

	return stdout.trim();
}
