# Document Converter md

A lightweight document conversion utility built with **Node.js and Microsoft MarkItDown**. It converts multiple document formats into Markdown (`.md`) files, making documents easier to share with AI tools such as ChatGPT and Claude Desktop, and to process in RAG (Retrieval-Augmented Generation) pipelines.

## Features

- Convert multiple document formats into Markdown.
- Batch conversion of files.
- Recursive directory scanning.
- Preserve the original folder structure in the output directory.
- Automatically create output directories.
- Process files sequentially.
- Report successful and failed conversions.
- Support local document processing.
- Use MarkItDown as the underlying conversion engine.

## Supported File Formats

| Category   | Extensions              |
| ---------- | ----------------------- |
| PDF        | `.pdf`                  |
| Word       | `.docx`                 |
| PowerPoint | `.pptx`                 |
| Excel      | `.xlsx`, `.xls`         |
| HTML       | `.html`, `.htm`         |
| CSV        | `.csv`                  |
| JSON       | `.json`                 |
| Images     | `.png`, `.jpg`, `.jpeg` |
| Audio      | `.wav`, `.mp3`          |

**Note:** Some formats require additional dependencies or configuration. Scanned PDFs may require OCR, and image/audio processing may require additional packages or services.

## Requirements

Make sure the following tools are installed:

| Requirement | Purpose                          |
| ----------- | -------------------------------- |
| Node.js     | Runs the JavaScript application  |
| npm         | Manages Node.js scripts          |
| Python 3    | Runs the MarkItDown engine       |
| pip         | Installs Python dependencies     |
| MarkItDown  | Converts documents into Markdown |

### Verify installations

Check Node.js:

```bash
node --version
```

Check npm:

```bash
npm --version
```

Check Python:

```bash
python3 --version
```

Check pip:

```bash
python3 -m pip --version
```

## Project Structure

```text
document-converter-md/
├── .venv/
├── input/
│   ├── document.pdf
│   ├── report.docx
│   └── presentation.pptx
├── output/
├── src/
│   └── index.js
├── .gitignore
├── package.json
└── README.md
```

### Directory Description

| Directory / File | Description                                      |
| ---------------- | ------------------------------------------------ |
| `.venv/`         | Python virtual environment containing MarkItDown |
| `input/`         | Source documents to convert                      |
| `output/`        | Generated Markdown files                         |
| `src/`           | JavaScript conversion implementation             |
| `index.js`       | Main conversion entry point                      |
| `.gitignore`     | Excludes dependencies and generated files        |
| `package.json`   | Node.js project configuration                    |
| `README.md`      | Project documentation                            |

## Installation

### 1. Clone the repository

```bash
git clone <repository-url>
cd document-converter-md
```

### 2. Initialize the Node.js project

If the project does not already have a `package.json`:

```bash
npm init -y
```

### 3. Create a Python virtual environment

```bash
python3 -m venv .venv
```

Activate the environment on macOS or Linux:

```bash
source .venv/bin/activate
```

On Windows:

```powershell
.venv\Scripts\activate
```

### 4. Install MarkItDown

Install the MarkItDown package with optional dependencies:

```bash
python -m pip install --upgrade pip
python -m pip install 'markitdown[all]'
```

The `[all]` option installs optional conversion dependencies. You can use a smaller installation if you only need specific document formats.

### 5. Verify MarkItDown

```bash
markitdown --version
```

If the command is unavailable, check that your virtual environment is activated.

## Configuration

The project uses the following directory configuration:

```javascript
const INPUT_DIR = path.resolve('input');
const OUTPUT_DIR = path.resolve('output');
```

- `INPUT_DIR`: Directory containing source documents.
- `OUTPUT_DIR`: Directory where converted Markdown files are saved.

### Supported Extensions

The supported extensions are maintained in a centralized `Set`:

```javascript
const SUPPORTED_EXTENSIONS = new Set([
	'.pdf',
	'.docx',
	'.pptx',
	'.xlsx',
	'.xls',
	'.html',
	'.htm',
	'.csv',
	'.json',
	'.png',
	'.jpg',
	'.jpeg',
	'.wav',
	'.mp3',
]);
```

Add or remove extensions here when changing the supported file types.

## Usage

### 1. Add source documents

Place your documents inside the `input/` directory.

Example:

```text
input/
├── architecture.pdf
├── requirements.docx
├── presentation.pptx
└── reports/
    └── sales.xlsx
```

### 2. Run the converter

Activate the Python virtual environment first:

```bash
source .venv/bin/activate
```

Run the Node.js application:

```bash
node src/index.js
```

Alternatively, configure an npm script in `package.json`:

```json
{
	"scripts": {
		"convert": "node src/index.js"
	}
}
```

Then execute:

```bash
npm run convert
```

To deactivate your Python virtual environment (.venv), run:

```bash
deactivate
```

### 3. View converted documents

The generated files will be available in the `output/` directory.

```text
output/
├── architecture.md
├── requirements.md
├── presentation.md
└── reports/
    └── sales.md
```

The converter preserves the relative directory structure of the source files.

## Direct MarkItDown CLI Usage

You can also use MarkItDown directly without running the JavaScript application.

Convert a single PDF:

```bash
markitdown notes.pdf -o notes.md
```

Convert other supported formats:

```bash
markitdown report.docx -o report.md

markitdown presentation.pptx -o presentation.md

markitdown spreadsheet.xlsx -o spreadsheet.md
```

Using shell redirection is also possible:

```bash
markitdown notes.pdf > notes.md
```

## Conversion Workflow

```text
             Source Documents
                    |
                    v
              Input Directory
                    |
                    v
             File Detection
                    |
                    v
           Extension Validation
                    |
                    v
           MarkItDown Converter
                    |
                    v
            Markdown Content
                    |
                    v
             Output Directory
                    |
                    v
              Generated .md
```

## Output Format

All supported source files are converted into Markdown (`.md`) files.

Example:

```text
input/
└── project-report.pdf

output/
└── project-report.md
```

The original source files remain unchanged.

### MDX Support

MarkItDown generates Markdown content rather than MDX components.

You can use the generated content in an `.mdx` file by changing the extension:

```bash
mv output/project-report.md output/project-report.mdx
```

However, renaming does not automatically convert Markdown into MDX components.

## Integration with AI Tools

The generated Markdown files can be shared with:

- ChatGPT
- Claude Desktop
- VS Code AI assistants
- Codex
- OpenCode

Markdown is also useful for preparing documents for AI-powered retrieval workflows.

## RAG Pipeline Integration

The converted Markdown files can be used as input for a Retrieval-Augmented Generation pipeline.

A typical workflow:

```text
Original Documents
       |
       v
  MarkItDown
       |
       v
 Markdown Files
       |
       v
 Text Extraction
       |
       v
  Text Chunking
       |
       v
  Embeddings
       |
       v
 Vector Database
       |
       v
 Semantic Retrieval
       |
       v
   LLM Response
```

For example, Markdown content can be chunked and embedded using OpenAI embedding models and stored in Supabase with pgvector.

## Error Handling and Limitations

- Unsupported file extensions are skipped.
- Failed conversions are reported in the terminal.
- Empty input directories return a no-files-found message.
- Nested directories are scanned recursively.
- The converter processes files sequentially to avoid excessive resource usage.
- Complex document layouts, charts, and tables may not be perfectly preserved.
- Scanned PDFs may require OCR.
- Image and audio conversions may require additional dependencies or API configuration.
- Large documents may require increased memory and processing time.

## Troubleshooting

### MarkItDown command not found

Make sure the Python virtual environment is activated:

```bash
source .venv/bin/activate
```

Check the executable:

```bash
which markitdown
```

### Python module not found

Install MarkItDown inside the active environment:

```bash
python -m pip install 'markitdown[all]'
```

### No supported files found

Check that:

- Files exist inside the `input/` directory.
- File extensions are included in `SUPPORTED_EXTENSIONS`.
- The file extensions are not being filtered incorrectly.

### Permission errors

Check that the application has permission to read source files and write to the output directory.

## Git Configuration

Recommended `.gitignore`:

```gitignore
# Node.js dependencies
node_modules/

# Python environment
.venv/
__pycache__/
*.pyc

# Environment variables
.env
.env.*

# Generated files
output/*
!output/.gitkeep

# Local input documents
input/*
!input/.gitkeep

# System files
.DS_Store
```

Keep the input and output directories in Git using `.gitkeep` files if needed.

## Development

Run the application:

```bash
npm run convert
```

Update the supported file extensions in the central configuration when adding new document formats.

## Future Improvements

- [ ] Add CLI arguments for custom input and output directories.
- [ ] Support Markdown and MDX output options.
- [ ] Add parallel conversion with concurrency limits.
- [ ] Add conversion progress reporting.
- [ ] Generate detailed conversion reports.
- [ ] Add OCR support for scanned documents.
- [ ] Add better image and audio processing support.
- [ ] Add unit and integration tests.
- [ ] Add Docker support.
- [ ] Add a drag-and-drop web interface.

## License

This project uses Microsoft MarkItDown as its document conversion engine.

Refer to the official MarkItDown repository for its license and dependency information:

https://github.com/microsoft/markitdown

---

**Built with Node.js, JavaScript, Python, and Microsoft MarkItDown.**
