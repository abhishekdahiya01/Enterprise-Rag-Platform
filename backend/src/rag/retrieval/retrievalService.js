
import Chunk from "../../models/Chunk.js";

import { generateEmbedding } from "../embeddings/embeddingService.js";

import { cosineSimilarity } from "./cosineSimilarity.js";

const EMBEDDING_MODEL =
    process.env.OLLAMA_EMBEDDING_MODEL || "nomic-embed-text";

export const retrieveRelevantChunks = async ({
    question,
    organizationId,
    knowledgeBaseId,
    topK = 3
}) => {
    if (!question || !question.trim()) {
        throw new Error("Question is required");
    }

    if (!organizationId || !knowledgeBaseId) {
        throw new Error("Organization and Knowledge Base are required");
    }

    if (!Number.isInteger(topK) || topK <= 0) {
        throw new Error("topK must be a positive integer");
    }

    // Step 1: Generate question embedding
    const questionEmbedding = await generateEmbedding(question);

    // Step 2: Fetch permitted chunks from MongoDB
    const chunks = await Chunk.find({
        organizationId,
        knowledgeBaseId,
        isActive: true,
        embeddingModel: EMBEDDING_MODEL,
        "embedding.767": { $exists: true }
    })
        .select("+embedding")
        .lean();

    if (chunks.length === 0) {
        return [];
    }

    // Step 3: Calculate similarity
    const rankedChunks = chunks.map((chunk) => {
        const score = cosineSimilarity(
            questionEmbedding,
            chunk.embedding
        );

        return {
            chunkId: chunk._id,
            documentId: chunk.documentId,
            pageNumber: chunk.pageNumber,
            chunkIndex: chunk.chunkIndex,
            content: chunk.content,
            score
        };
    });

    // Step 4: Sort highest similarity first
    rankedChunks.sort((a, b) => b.score - a.score);

    // Step 5: Return top relevant chunks
    return rankedChunks.slice(0, topK);
};
