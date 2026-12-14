
import mongoose from "mongoose";

const knowledgeBaseSchema = new mongoose.Schema(
    {
        organizationId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Organization",
            required: true
        },

        name: {
            type: String,
            required: true,
            trim: true
        },

        description: {
            type: String,
            trim: true,
            default: ""
        },

        accessControl: {
            type: String,
            enum: ["ORGANIZATION", "RESTRICTED"],
            default: "ORGANIZATION"
        },

        isActive: {
            type: Boolean,
            default: true
        },

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        }
    },
    {
        timestamps: true
    }
);

// Prevent duplicate Knowledge Base names in one organization
knowledgeBaseSchema.index(
    { organizationId: 1, name: 1 },
    { unique: true }
);

const KnowledgeBase = mongoose.model(
    "KnowledgeBase",
    knowledgeBaseSchema
);

export default KnowledgeBase;
