import express from "express";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";

import authRoutes from "./routes/auth.routes.js";

//Express Application
const app = express();

//security Middleware
app.use(helmet());

//CORS configuration
app.use(cors());

//JSON Data Middleware
app.use(express.json());

//URL Enxoded Data Middleware
app.use(express.urlencoded({ extended: true}));

//API Rate Limiting
const limiter = rateLimit({
    windowMs: 12*60*1000,
    limit: 100,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many requests. Please try again later."
    }
});

app.use("api/",limiter);

//
app.use("/api/auth", authRoutes);

//Health check API
app.get("/api/health", (req,res)=>{
    res.status(200).json({
        success: true,
        message: "Enterprise RAG API is running",
        timestamp: new Date.toISOString()
    });
});

//Root API
app.get("/", (req, res) =>{
    res.status(200).json({
        success: true,
        message:"Welcome to Enterprise AI Knowledge Assistant"
    });
});

//404 Route
app.use((req, res) =>{
    res.status(404).json({
        success: false,
        message: "API route not found"
    });
});

export default app;