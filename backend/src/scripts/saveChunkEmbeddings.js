
import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import connectDB from "../config/db.js";

import Chunk from "../models/Chunk.js";
import { generateEmbedding } from "../rag/embeddings/embeddingService.js";

const EMBEDDING_MODEL =
    process.env.OLLAMA_EMBEDDING_MODEL || "nomic-embed-text";

const saveChunkEmbeddings = async () => {
    try {
        await connectDB();

        const chunks = await Chunk.find({
            isActive: true
        }).sort({ chunkIndex: 1 });

        if (chunks.length === 0) {
            console.log("No active chunks found.");
            return;
        }

        console.log("Total Chunks Found:", chunks.length);

        let successCount = 0;
        let failedCount = 0;

        for (const chunk of chunks) {
            try {
                // Skip chunks that already have the correct embedding
                if (
                    chunk.embedding?.length === 768 &&
                    chunk.embeddingModel === EMBEDDING_MODEL
                ) {
                    console.log(
                        `Chunk ${chunk.chunkIndex} already has embedding. Skipping.`
                    );
                    successCount++;
                    continue;
                }

                console.log(
                    `Generating embedding for chunk ${chunk.chunkIndex}...`
                );

                const embedding = await generateEmbedding(chunk.content);

                await Chunk.updateOne(
                    { _id: chunk._id },
                    {
                        $set: {
                            embedding,
                            embeddingModel: EMBEDDING_MODEL
                        }
                    }
                );

                successCount++;

                console.log(
                    `Chunk ${chunk.chunkIndex} embedding saved.`
                );

            } catch (error) {
                failedCount++;

                console.error(
                    `Chunk ${chunk.chunkIndex} failed:`,
                    error.message
                );
            }
        }

      const chunksWithoutEmbedding = await Chunk.countDocuments({
    isActive: true,
    $expr: {
        $ne: [
            { $size: { $ifNull: ["$embedding", []] } },
            768
        ]
    }
});

console.log(
    "Chunks without 768-dimension embedding:",
    chunksWithoutEmbedding
);
        console.log("\nEmbedding Process Completed!");
        console.log("Successful Chunks:", successCount);
        console.log("Failed Chunks:", failedCount);
        console.log(
    "Chunks without 768-dimension embedding:",
    chunksWithoutEmbedding
);
    } catch (error) {
        console.error("Embedding Storage Failed:", error.message);

    } finally {
        await mongoose.disconnect();
        console.log("MongoDB Disconnected");
    }
};

saveChunkEmbeddings();
