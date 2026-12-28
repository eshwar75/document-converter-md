import fs from 'node:fs';
import path from 'node:path';
import { SUPPORTED_EXTENSION_SET } from '../constants';

// Recursively find supported files
export function findFiles(directory: string): string[] {
	if (!fs.existsSync(directory)) {
		return [];
	}

	const files: string[] = [];

	for (const entry of fs.readdirSync(directory, {
		withFileTypes: true,
	})) {
		const fullPath = path.join(directory, entry.name);

		if (entry.isDirectory()) {
			files.push(...findFiles(fullPath));
		} else if (
			entry.isFile() &&
			SUPPORTED_EXTENSION_SET.has(path.extname(entry.name).toLowerCase())
		) {
			files.push(fullPath);
		}
	}

	return files;
}
