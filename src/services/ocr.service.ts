import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { OCR_SCRIPT, PYTHON_PATH } from '../adapters';
import { PROCESS_CONFIG } from '../config/process.config';

const execFileAsync = promisify(execFile);

export async function extractImageText(imagePath: string): Promise<string> {
	const { stdout } = await execFileAsync(
		PYTHON_PATH,
		[OCR_SCRIPT, path.resolve(imagePath)],
		{ maxBuffer: PROCESS_CONFIG.maxBuffer, encoding: PROCESS_CONFIG.encoding },
	);

	return stdout.trim();
}
