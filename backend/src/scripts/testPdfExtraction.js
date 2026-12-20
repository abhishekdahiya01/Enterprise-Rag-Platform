
import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import connectDB from "../config/db.js";

import Document from "../models/Document.js";
import Chunk from "../models/Chunk.js";

import { extractPdfText } from "../rag/ingestion/pdfExtractor.js";
import { chunkText } from "../rag/chunking/textChunker.js";

const testPdfExtraction = async () => {
    try {
        await connectDB();

        // Step 1: Find latest uploaded PDF
        const document = await Document.findOne({
            fileType: "PDF",
            isActive: true
        }).sort({ createdAt: -1 });

        if (!document) {
            console.log("No uploaded PDF found.");
            return;
        }

        console.log("PDF Name:", document.originalName);

        // Step 2: Validate required document fields
        if (!document.organizationId || !document.knowledgeBaseId) {
            throw new Error(
                "Document is missing organizationId or knowledgeBaseId"
            );
        }

        // Step 3: Extract PDF text
        const result = await extractPdfText(document.filePath);

        console.log("Total Pages:", result.totalPages);

        // Step 4: Generate chunks
        const chunks = chunkText(result.pages, 1000, 150);

        console.log("Total Generated Chunks:", chunks.length);

        // Step 5: Prepare MongoDB chunk documents
        const chunkDocuments = chunks.map((chunk) => ({
            organizationId: document.organizationId,
            documentId: document._id,
            knowledgeBaseId: document.knowledgeBaseId,
            chunkIndex: chunk.chunkIndex,
            pageNumber: chunk.pageNumber,
            content: chunk.content,
            characterCount: chunk.characterCount
        }));

        // Step 6: Remove previous chunks of this document
        await Chunk.deleteMany({
            organizationId: document.organizationId,
            documentId: document._id
        });

        // Step 7: Save new chunks
        const savedChunks = await Chunk.insertMany(chunkDocuments);

        console.log("\nChunks saved successfully!");
        console.log("Saved Chunks:", savedChunks.length);

        // Step 8: Verify MongoDB storage
        const totalChunks = await Chunk.countDocuments({
            organizationId: document.organizationId,
            documentId: document._id
        });

        console.log("Verified Chunks in MongoDB:", totalChunks);

        // Step 9: Display first saved chunk
        const firstChunk = await Chunk.findOne({
            organizationId: document.organizationId,
            documentId: document._id
        }).sort({ chunkIndex: 1 });

        console.log("\nFirst Saved Chunk:");
        console.log(firstChunk);

    } catch (error) {
        console.error("Chunk Storage Failed:", error.message);

    } finally {
        await mongoose.disconnect();
        console.log("\nMongoDB Disconnected");
    }
};

testPdfExtraction();
