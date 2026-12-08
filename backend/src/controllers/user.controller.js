
import bcrypt from "bcryptjs";
import User from "../models/User.js";

export const createUser = async (req, res) => {
    try {
        const { fullName, email, password, role } = req.body;

        // Validate required fields
        if (!fullName || !email || !password || !role) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        // Validate full name
        if (fullName.trim().length < 3) {
            return res.status(400).json({
                success: false,
                message: "Full name must contain at least 3 characters"
            });
        }

        // Normalize email
        const normalizedEmail = email.trim().toLowerCase();

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(normalizedEmail)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email address"
            });
        }

        // Validate password
        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters long"
            });
        }

        // Only these roles can be created by ORG_ADMIN
        const allowedRoles = [
            "EMPLOYEE",
            "KNOWLEDGE_MANAGER"
        ];

        if (!allowedRoles.includes(role)) {
            return res.status(403).json({
                success: false,
                message: "You cannot create this role"
            });
        }

        // Get organization ID from authenticated user
        const organizationId = req.user.organizationId;

        // Check whether email already exists in this organization
        const existingUser = await User.findOne({
            email: normalizedEmail,
            organizationId
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "User with this email already exists"
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 12);

        // Create user
        const user = await User.create({
            fullName: fullName.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            role,
            organizationId
        });

        return res.status(201).json({
            success: true,
            message: "User created successfully",
            data: {
                user: {
                    id: user._id,
                    fullName: user.fullName,
                    email: user.email,
                    role: user.role,
                    organizationId: user.organizationId,
                    isActive: user.isActive
                }
            }
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "User with this email already exists"
            });
        }

        console.error("Create User Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};
