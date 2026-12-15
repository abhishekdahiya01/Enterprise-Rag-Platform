
import express from "express";
import multer from "multer";

import upload from "../config/multer.js";
import { uploadDocument } from "../controllers/document.controller.js";

import { verifyToken } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";

const router = express.Router();

// Handle Multer upload errors
const handleDocumentUpload = (req, res, next) => {
    upload.single("document")(req, res, (error) => {
        if (error) {
            const statusCode =
                error instanceof multer.MulterError &&
                error.code === "LIMIT_FILE_SIZE"
                    ? 413
                    : 400;

            return res.status(statusCode).json({
                success: false,
                message: error.message
            });
        }

        next();
    });
};

// Upload Document
router.post(
    "/upload",
    verifyToken,
    authorizeRoles("ORG_ADMIN", "KNOWLEDGE_MANAGER"),
    handleDocumentUpload,
    uploadDocument
);

export default router;
