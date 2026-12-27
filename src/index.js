
const fs = require("node:fs");
const path = require("node:path");
const { execFile } = require("node:child_process");
const { promisify } = require("node:util");
const { SUPPORTED_EXTENSIONS } = require("./constants/supported-extensions.js");

const execFileAsync = promisify(execFile);

const INPUT_DIR = path.resolve("input");
const OUTPUT_DIR = path.resolve("output");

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
            SUPPORTED_EXTENSIONS.has(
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

    const outputFile = path.join(
        OUTPUT_DIR,
        relativePath.replace(/\.[^.]+$/, ".md")
    );

    fs.mkdirSync(path.dirname(outputFile), {
        recursive: true,
    });

    try {
        const { stdout } = await execFileAsync(
            "markitdown",
            [file],
            {
                maxBuffer: 50 * 1024 * 1024,
                encoding: "utf8",
            }
        );

        fs.writeFileSync(outputFile, stdout, "utf8");

        console.log(`Converted: ${file} -> ${outputFile}`);

        return true;
    } catch (error) {
        console.error(`Failed: ${file} | ${error.message}`);
        return false;
    }
}

// Main function
async function main() {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });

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
