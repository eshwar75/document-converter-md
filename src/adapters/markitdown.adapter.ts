import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { PROCESS_CONFIG } from '../config/process.config';
import { ConversionCommand } from '../constants';

const execFileAsync = promisify(execFile);

export async function extractFile(file: string): Promise<string> {
	const { stdout } = await execFileAsync(ConversionCommand.MARKITDOWN, [file], {
		maxBuffer: PROCESS_CONFIG.maxBuffer,
		encoding: PROCESS_CONFIG.encoding,
	});

	return stdout;
}
