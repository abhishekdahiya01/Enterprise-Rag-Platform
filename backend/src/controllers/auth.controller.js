
import bcrypt from "bcryptjs";
import Organization from "../models/Organization.js";
import User from "../models/User.js";

export const registerOrganization = async (req, res) => {
    let createdOrganization = null;

    try {
        const {
            organizationName,
            organizationEmail,
            fullName,
            email,
            password,
            role
        } = req.body;

        // Required field validation
        if (
            !organizationName ||
            !organizationEmail ||
            !fullName ||
            !email ||
            !password ||
            !role
        ) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        // Allowed roles
        const allowedRoles = [
            "SUPER_ADMIN",
            "ORG_ADMIN",
            "KNOWLEDGE_MANAGER",
            "EMPLOYEE"
        ];

        // Role validation
        if (!allowedRoles.includes(role)) {
            return res.status(400).json({
                success: false,
                message: "Invalid role",
                allowedRoles
            });
        }

        // Public registration security
        if (role !== "ORG_ADMIN") {
            return res.status(403).json({
                success: false,
                message: "Only ORG_ADMIN role is allowed during organization registration"
            });
        }

        // Password validation
        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters"
            });
        }

        // Generate organization slug
        const slug = organizationName
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "");

        if (!slug) {
            return res.status(400).json({
                success: false,
                message: "Invalid organization name"
            });
        }

        // Check existing organization
        const existingOrganization = await Organization.findOne({
            slug
        });

        if (existingOrganization) {
            return res.status(400).json({
                success: false,
                message: "Organization already exists"
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 12);

        // Create organization
        createdOrganization = await Organization.create({
            name: organizationName.trim(),
            slug,
            email: organizationEmail.trim().toLowerCase()
        });

        // Create organization admin
        const user = await User.create({
            fullName: fullName.trim(),
            email: email.trim().toLowerCase(),
            password: hashedPassword,
            role,
            organizationId: createdOrganization._id
        });

        return res.status(201).json({
            success: true,
            message: "Organization registered successfully",
            data: {
                organization: {
                    id: createdOrganization._id,
                    name: createdOrganization.name,
                    slug: createdOrganization.slug
                },
                user: {
                    id: user._id,
                    fullName: user.fullName,
                    email: user.email,
                    role: user.role
                }
            }
        });

    } catch (error) {

        // Rollback organization if user creation failed
        if (createdOrganization) {
            try {
                await Organization.findByIdAndDelete(
                    createdOrganization._id
                );
            } catch (rollbackError) {
                console.error(
                    "Organization rollback failed:",
                    rollbackError.message
                );
            }
        }

        if (error.code === 11000) {
            return res.status(400).json({
                success: false,
                message: "This email or organization is already registered"
            });
        }

        console.error("Organization Registration Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};
