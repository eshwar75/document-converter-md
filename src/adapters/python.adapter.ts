import path from 'node:path';

const PROJECT_ROOT = process.cwd();

export const PYTHON_PATH = path.resolve(
	PROJECT_ROOT,
	'python-services/.venv/bin/python',
);

export const OCR_SCRIPT = path.resolve(
	PROJECT_ROOT,
	'python-services/src/ocr/ocr_service.py',
);

export const SCANNED_PDF_SCRIPT = path.resolve(
	PROJECT_ROOT,
	'python-services/src/ocr/scanned_pdf_service.py',
);
