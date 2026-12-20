
import { readFile } from "fs/promises";
import { PDFParse } from "pdf-parse";

export const extractPdfText = async (filePath) => {
    let parser;

    try {
        const pdfBuffer = await readFile(filePath);

        parser = new PDFParse({
            data: pdfBuffer
        });

        const result = await parser.getText();

        const pages = result.pages
            .map((page) => ({
                pageNumber: page.num,
                text: page.text.trim()
            }))
            .filter((page) => page.text.length > 0);

        const extractedText = pages
            .map((page) => page.text)
            .join("\n\n");

        if (!extractedText) {
            throw new Error("No readable text found in PDF");
        }

        return {
            text: extractedText,
            totalPages: result.total,
            pages
        };

    } catch (error) {
        console.error("PDF Extraction Error:", error.message);
        throw error;

    } finally {
        if (parser) {
            await parser.destroy();
        }
    }
};
