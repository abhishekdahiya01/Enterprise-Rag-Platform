
import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import connectDB from "../config/db.js";

import Chunk from "../models/Chunk.js";
import { generateEmbedding } from "../rag/embeddings/embeddingService.js";

const testEmbedding = async () => {
    try {
        await connectDB();

        const chunk = await Chunk.findOne({
            isActive: true
        }).sort({ chunkIndex: 1 });

        if (!chunk) {
            throw new Error("No active chunks found in MongoDB");
        }

        console.log("Chunk ID:", chunk._id);
        console.log("Chunk Index:", chunk.chunkIndex);
        console.log("Generating embedding...");

        const embedding = await generateEmbedding(chunk.content);

        console.log("\nEmbedding Generated Successfully!");
        console.log("Vector Dimensions:", embedding.length);
        console.log("First 10 Values:", embedding.slice(0, 10));

    } catch (error) {
        console.error("Embedding Test Failed:", error.message);

    } finally {
        await mongoose.disconnect();
        console.log("\nMongoDB Disconnected");
    }
};

testEmbedding();
