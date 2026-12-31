import path from 'node:path';
import { OutputFormat } from '../constants';

export const INPUT_DIR = path.resolve('input');
export const OUTPUT_DIR = path.resolve('output');

export const MARKITDOWN_DIR = path.join(OUTPUT_DIR, OutputFormat.MARKDOWN);

export const JSON_DIR = path.join(OUTPUT_DIR, OutputFormat.JSON);

export const FAILED_DIR = path.join(OUTPUT_DIR, OutputFormat.FAILED);

export const CHUNK_DIR = path.join(OUTPUT_DIR, OutputFormat.CHUNKS);

export const OUTPUT_DIRS = [MARKITDOWN_DIR, JSON_DIR, FAILED_DIR];
