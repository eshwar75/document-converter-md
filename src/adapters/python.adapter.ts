import path from 'node:path';

const PROJECT_ROOT = process.cwd();

export const PYTHON_SERVICES_DIR = path.resolve('python-services');
export const PYTHON_SOURCE_DIR = path.join(PYTHON_SERVICES_DIR, 'src');

export const PYTHON_PATH = path.resolve(
	PROJECT_ROOT,
	'python-services/.venv/bin/python',
);

export const IMAGE_OCR_SCRIPT = path.resolve(
	PROJECT_ROOT,
	'python-services/src/ocr/ocr_service.py',
);

export const SCANNED_PDF_OCR_SCRIPT = path.resolve(
	PROJECT_ROOT,
	'python-services/src/ocr/scanned_pdf_service.py',
);

export const PDF_DETECTOR_SCRIPT = path.resolve(
	PROJECT_ROOT,
	'python-services/src/utils/pdf_detector.py',
);

export const PP_STRUCTURE_SCRIPT = path.resolve(
	PROJECT_ROOT,
	'python-services/src/document_structure/pp_structure_service.py',
);

export const PPTX_CHARTS_SCRIPT = path.resolve(
	PROJECT_ROOT,
	'python-services/src/ocr/extract-pptx-charts.py',
);
