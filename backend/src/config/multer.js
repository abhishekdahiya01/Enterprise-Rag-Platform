
import multer from "multer";
import path from "path";
import fs from "fs";
import { randomUUID } from "crypto";

// Upload directory
const uploadDirectory = path.resolve("uploads/documents");

// Create directory if it does not exist
if (!fs.existsSync(uploadDirectory)) {
    fs.mkdirSync(uploadDirectory, { recursive: true });
}

// Storage configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDirectory);
    },

    filename: (req, file, cb) => {
        const extension = path.extname(file.originalname).toLowerCase();

        const uniqueFileName = `${randomUUID()}${extension}`;

        cb(null, uniqueFileName);
    }
});

// Allowed file types
const allowedMimeTypes = {
    ".pdf": ["application/pdf"],
    ".docx": [
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ],
    ".txt": ["text/plain"],
    ".csv": ["text/csv", "application/vnd.ms-excel"],
    ".md": ["text/markdown", "text/plain"]
};

// File validation
const fileFilter = (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();

    const allowedMimeType = allowedMimeTypes[extension];

    if (!allowedMimeType || !allowedMimeType.includes(file.mimetype)) {
        return cb(new Error("Only PDF, DOCX, TXT, CSV and Markdown files are allowed"));
    }

    cb(null, true);
};

// Multer configuration
const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 10 * 1024 * 1024
    }
});

export default upload;
