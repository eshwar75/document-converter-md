import fs from "node:fs";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { IMAGE_EXTENSION_SET, SUPPORTED_EXTENSION_SET } from "./constants";
import { extractText } from "./services";
import { PROCESS_CONFIG } from "./config/process.config";

const execFileAsync = promisify(execFile);

const INPUT_DIR = path.resolve("input");
const OUTPUT_DIR = path.resolve("output");

const MARKITDOWN_DIR = path.join(OUTPUT_DIR, "markitdown");
const JSON_DIR = path.join(OUTPUT_DIR, "json");

// Recursively find supported files
function findFiles(directory) {
    if (!fs.existsSync(directory)) {
        return [];
    }

    const files = [];

    for (const entry of fs.readdirSync(directory, {
        withFileTypes: true,
    })) {
        const fullPath = path.join(directory, entry.name);

        if (entry.isDirectory()) {
            files.push(...findFiles(fullPath));
        } else if (
            entry.isFile() &&
            SUPPORTED_EXTENSION_SET.has(
                path.extname(entry.name).toLowerCase()
            )
        ) {
            files.push(fullPath);
        }
    }

    return files;
}

// Convert file using MarkItDown CLI
async function convertFile(file) {
    const relativePath = path.relative(INPUT_DIR, file);
    const inputFilename = path.basename(file);
    const fileExtension = path.extname(inputFilename).toLowerCase();

    const markdownFile = path.join(
        MARKITDOWN_DIR,
        relativePath.replace(/\.[^.]+$/, ".md")
    );

    const jsonFile = path.join(
        JSON_DIR,
        relativePath.replace(/\.[^.]+$/, ".json")
    );

    // Create output directories
    fs.mkdirSync(path.dirname(markdownFile), {
        recursive: true,
    });

    fs.mkdirSync(path.dirname(jsonFile), {
        recursive: true,
    });

    // try {
    //     const { stdout } = await execFileAsync(
    //         "markitdown",
    //         [file],
    //         {
    //             maxBuffer: 50 * 1024 * 1024,
    //             encoding: "utf8",
    //         }
    //     );

    //     // Save Markdown output
    //     fs.writeFileSync(markdownFile, stdout, "utf8");

    //     // Save JSON output
    //     const jsonData = {
    //         metadata: {
    //             source: relativePath,
    //             filename: inputFilename,
    //             file_type: fileExtension,
    //             conversion_format: "markdown",
    //             conversion_status: "completed",
    //         },
    //         content: {
    //             format: "markdown",
    //             text: stdout,
    //         }
    //     };

    //     fs.writeFileSync(
    //         jsonFile,
    //         JSON.stringify(jsonData, null, 2),
    //         "utf8"
    //     );

    //     console.log(`Converted: ${file}`);
    //     console.log(`Markdown: ${markdownFile}`);
    //     console.log(`JSON: ${jsonFile}`);

    //     return true;
    // } catch (error) {
    //     const message =
    //         error instanceof Error ? error.message : String(error);

    //     console.error(`Failed: ${file} | ${message}`);
    //     return false;
    // }
    try {
        let markdown;

        const isImage = IMAGE_EXTENSION_SET.has(fileExtension);

        if (isImage) {
            // Extract text using PaddleOCR
            markdown = await extractText(file);
        } else {
            // Convert documents using MarkItDown
            const { stdout } = await execFileAsync(
                "markitdown",
                [file],
                { maxBuffer: PROCESS_CONFIG.maxBuffer, encoding: PROCESS_CONFIG.encoding }
            );

            markdown = stdout;
        }

        // Save Markdown output
        fs.writeFileSync(markdownFile, markdown, "utf8");

        // Save JSON output
        const jsonData = {
            metadata: {
                source: relativePath,
                filename: inputFilename,
                file_type: fileExtension,
                conversion_format: "markdown",
                conversion_status: "completed",
                conversion_engine: isImage ? "paddleocr" : "markitdown",
            },
            content: {
                format: "markdown",
                text: markdown,
            },
        };

        fs.writeFileSync(
            jsonFile,
            JSON.stringify(jsonData, null, 2),
            "utf8"
        );

        console.log(`Converted: ${file}`);
        console.log(`Engine: ${isImage ? "PaddleOCR" : "MarkItDown"}`);
        console.log(`Markdown: ${markdownFile}`);
        console.log(`JSON: ${jsonFile}`);

        return true;
    } catch (error) {
        const message =
            error instanceof Error ? error.message : String(error);

        console.error(`Failed: ${file} | ${message}`);
        return false;
    }
}

// Main function
async function main() {
    fs.mkdirSync(MARKITDOWN_DIR, { recursive: true });
    fs.mkdirSync(JSON_DIR, { recursive: true });

    const files = findFiles(INPUT_DIR);

    if (files.length === 0) {
        console.log("No supported files found.");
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

    console.log("\nConversion completed.");
    console.log(`Total files: ${files.length}`);
    console.log(`Successful: ${successful}`);
    console.log(`Failed: ${failed}`);
}

main().catch(console.error);
