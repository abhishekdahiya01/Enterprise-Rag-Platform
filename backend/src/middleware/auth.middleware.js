
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Organization from "../models/Organization.js";

export const verifyToken = async (req, res, next) => {
    try {
        // Get token from Authorization header
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Access denied. Token is required"
            });
        }

        const token = authHeader.split(" ")[1];

        // Check JWT secret
        if (!process.env.JWT_SECRET) {
            return res.status(500).json({
                success: false,
                message: "JWT configuration is missing"
            });
        }

        // Verify JWT token
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // Find user in database
        const user = await User.findById(decoded.userId).select(
            "_id fullName email role organizationId isActive"
        );

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User not found. Please login again."
            });
        }

        // Check user status
        if (!user.isActive) {
            return res.status(403).json({
                success: false,
                message: "Your account is inactive"
            });
        }

        // Verify organization identity
        if (
            !user.organizationId ||
            user.organizationId.toString() !== decoded.organizationId
        ) {
            return res.status(401).json({
                success: false,
                message: "Invalid organization access"
            });
        }

        // Check organization status
        const organization = await Organization.findById(
            user.organizationId
        );

        if (!organization || !organization.isActive) {
            return res.status(403).json({
                success: false,
                message: "Organization is inactive"
            });
        }

        // Attach authenticated user to request
        req.user = {
            userId: user._id.toString(),
            fullName: user.fullName,
            email: user.email,
            role: user.role,
            organizationId: user.organizationId.toString()
        };

        // Continue to next middleware or controller
        next();

    } catch (error) {
        if (
            error.name === "JsonWebTokenError" ||
            error.name === "TokenExpiredError"
        ) {
            return res.status(401).json({
                success: false,
                message: "Invalid or expired token"
            });
        }

        console.error("Authentication Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};
