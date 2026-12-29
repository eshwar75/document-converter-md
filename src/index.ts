import fs from 'node:fs';
import { convertFile, findFiles } from './services';
import { FAILED_DIR, INPUT_DIR, JSON_DIR, MARKITDOWN_DIR } from './config';

async function main(): Promise<void> {
	for (const directory of [MARKITDOWN_DIR, JSON_DIR, FAILED_DIR]) {
		fs.mkdirSync(directory, { recursive: true });
	}

	const files = findFiles(INPUT_DIR);

	if (files.length === 0) {
		console.log('No supported files found.');
		return;
	}

	let successful = 0;
	let failed = 0;

	for (const file of files) {
		const result = await convertFile(file);

		if (result) {
			successful++;
		} else {
			failed++;
		}
	}

	console.log('\nConversion completed.');
	console.log(`Total files: ${files.length}`);
	console.log(`Successful: ${successful}`);
	console.log(`Failed: ${failed}`);
}

main().catch(console.error);
