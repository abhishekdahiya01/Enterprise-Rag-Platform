
import express from "express";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";

import authRoutes from "./routes/auth.routes.js";
import userRoutes from "./routes/user.routes.js";
import knowledgeBaseRoutes from "./routes/knowledgeBase.routes.js"
import documentsRoutes from "./routes/document.routes.js";

const app = express();

app.get("/test-server", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Correct app.js is running"
    });
});

// Security Middleware
app.use(helmet());

// CORS Configuration
app.use(cors());

// JSON Data Middleware
app.use(express.json());

// URL Encoded Data Middleware
app.use(express.urlencoded({ extended: true }));

// API Rate Limiting
const limiter = rateLimit({
    windowMs: 12 * 60 * 1000,
    limit: 100,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many requests. Please try again later."
    }
});

app.use("/api", limiter);

// Authentication Routes
app.use("/api/auth", authRoutes);

//user routes
app.use("/api/users",userRoutes);

//knowledgeBase route
app.use("/api/knowledge-bases", knowledgeBaseRoutes);

//documents
app.use("/api/documents", documentsRoutes);

// Health Check API
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Enterprise RAG API is running",
        timestamp: new Date().toISOString()
    });
});

// Root API
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Welcome to Enterprise AI Knowledge Assistant"
    });
});

// 404 Route
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "API route not found"
    });
});

export default app;
