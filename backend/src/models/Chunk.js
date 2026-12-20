
import mongoose from "mongoose";

const chunkSchema = new mongoose.Schema(
    {
        organizationId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Organization",
            required: true,
            index: true
        },

        documentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Document",
            required: true
        },

        knowledgeBaseId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "KnowledgeBase",
            required: true
        },

        chunkIndex: {
            type: Number,
            required: true
        },

        pageNumber: {
            type: Number,
            required: true
        },

        content: {
            type: String,
            required: true,
            trim: true
        },

        characterCount: {
            type: Number,
            required: true
        },

        embedding: {
    type: [Number],
    default: undefined
},

embeddingModel: {
    type: String,
    default: null
},

        isActive: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

chunkSchema.index(
    {
        organizationId: 1,
        documentId: 1,
        chunkIndex: 1
    },
    {
        unique: true
    }
);

chunkSchema.index({
    organizationId: 1,
    knowledgeBaseId: 1,
    isActive: 1
});

const Chunk = mongoose.model("Chunk", chunkSchema);

export default Chunk;
