import fs from 'node:fs';
import path from 'node:path';
import { convertFile, findFiles } from './services';
import { OutputFormat } from './constants';

const INPUT_DIR = path.resolve('input');
const OUTPUT_DIR = path.resolve('output');

const MARKITDOWN_DIR = path.join(OUTPUT_DIR, OutputFormat.MARKDOWN);
const JSON_DIR = path.join(OUTPUT_DIR, OutputFormat.JSON);

async function main(): Promise<void> {
	fs.mkdirSync(MARKITDOWN_DIR, { recursive: true });
	fs.mkdirSync(JSON_DIR, { recursive: true });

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
