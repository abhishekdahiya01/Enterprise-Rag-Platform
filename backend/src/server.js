import dotenv from "dotenv";



import app from "./app.js";
import connectDB from "./config/db.js";


// Load Environment Variables
dotenv.config();

// Server Port
const PORT = process.env.PORT || 8000;

// Start Server
const startServer = async () => {
    try {
        app.listen(PORT, () => {
            console.log(`Enterprise RAG Server running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

// Initialize Server
startServer();