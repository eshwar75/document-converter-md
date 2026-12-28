import path from 'node:path';

export const PYTHON_PATH = path.resolve(
	process.cwd(),
	'python/.venv/bin/python',
);

export const OCR_SCRIPT = path.resolve(
	process.cwd(),
	'python/src/ocr/ocr_service.py',
);
