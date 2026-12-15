
import mongoose from "mongoose";
import fs from "fs/promises";
import Document from "../models/Document.js";
import KnowledgeBase from "../models/knowledgeBase.js";

// Upload Document API
export const uploadDocument = async (req, res) => {
    let uploadedFilePath = null;

    try {
        // Check uploaded file
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please upload a document"
            });
        }

        uploadedFilePath = req.file.path;

        const { knowledgeBaseId } = req.body;

        // Validate Knowledge Base ID
        if (
            !knowledgeBaseId ||
            !mongoose.Types.ObjectId.isValid(knowledgeBaseId)
        ) {
            await fs.unlink(uploadedFilePath);

            return res.status(400).json({
                success: false,
                message: "Valid Knowledge Base ID is required"
            });
        }

        // Check Knowledge Base belongs to logged-in organization
        const knowledgeBase = await KnowledgeBase.findOne({
            _id: knowledgeBaseId,
            organizationId: req.user.organizationId,
            isActive: true
        });

        if (!knowledgeBase) {
            await fs.unlink(uploadedFilePath);

            return res.status(404).json({
                success: false,
                message: "Active Knowledge Base not found"
            });
        }

        // Determine file type
        const extension = req.file.originalname
            .split(".")
            .pop()
            .toLowerCase();

        const fileTypes = {
            pdf: "PDF",
            docx: "DOCX",
            txt: "TXT",
            csv: "CSV",
            md: "MARKDOWN"
        };

        const fileType = fileTypes[extension];

        // Save document details in MongoDB
        const document = await Document.create({
            organizationId: req.user.organizationId,
            knowledgeBaseId: knowledgeBase._id,
            uploadedBy: req.user.userId,
            originalName: req.file.originalname,
            fileName: req.file.filename,
            filePath: req.file.path,
            fileType,
            mimeType: req.file.mimetype,
            fileSize: req.file.size,
            status: "PENDING"
        });

        return res.status(201).json({
            success: true,
            message: "Document uploaded successfully",
            data: document
        });

    } catch (error) {
        // Remove uploaded file if database operation fails
        if (uploadedFilePath) {
            try {
                await fs.unlink(uploadedFilePath);
            } catch (fileError) {
                console.error("File cleanup error:", fileError.message);
            }
        }

        console.error("Upload Document Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};
