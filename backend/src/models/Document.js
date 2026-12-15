
import mongoose from "mongoose";

const documentSchema = new mongoose.Schema(
    {
        organizationId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Organization",
            required: true
        },

        knowledgeBaseId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "KnowledgeBase",
            required: true
        },

        uploadedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        originalName: {
            type: String,
            required: true,
            trim: true
        },

        fileName: {
            type: String,
            required: true,
            trim: true
        },

        filePath: {
            type: String,
            required: true
        },

        fileType: {
            type: String,
            enum: ["PDF", "DOCX", "TXT", "CSV", "MARKDOWN"],
            required: true
        },

        mimeType: {
            type: String,
            required: true
        },

        fileSize: {
            type: Number,
            required: true
        },

        status: {
            type: String,
            enum: ["PENDING", "PROCESSING", "COMPLETED", "FAILED"],
            default: "PENDING"
        },

        errorMessage: {
            type: String,
            default: ""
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

// Indexes for organization and Knowledge Base filtering
documentSchema.index({
    organizationId: 1,
    knowledgeBaseId: 1,
    createdAt: -1
});

const Document = mongoose.model("Document", documentSchema);

export default Document;
