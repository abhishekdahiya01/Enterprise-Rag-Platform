
import KnowledgeBase from "../models/knowledgeBase.js";
import mongoose from "mongoose";

//POST
export const createKnowledgeBase = async (req, res) => {
    try {
        const { name, description, accessControl } = req.body;

        // Validate required field
        if (!name || typeof name !== "string" || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Knowledge Base name is required"
            });
        }

        // Validate description
        if (
            description !== undefined &&
            typeof description !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Description must be a string"
            });
        }

        // Validate access control
        const allowedAccess = [
            "ORGANIZATION",
            "RESTRICTED"
        ];

        if (
            accessControl !== undefined &&
            !allowedAccess.includes(accessControl)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid access control value",
                allowedAccess
            });
        }

        // Get organization and user from authenticated user
        const organizationId = req.user.organizationId;
        const createdBy = req.user.userId;

        // Check duplicate Knowledge Base
        const existingKnowledgeBase = await  KnowledgeBase.findOne({
            organizationId,
            name: name.trim()
        });

        if (existingKnowledgeBase) {
            return res.status(409).json({
                success: false,
                message: "Knowledge Base with this name already exists"
            });
        }

        // Create Knowledge Base
        const knowledgeBase = await  KnowledgeBase.create({
            organizationId,
            name: name.trim(),
            description: description?.trim() || "",
            accessControl: accessControl || "ORGANIZATION",
            createdBy
        });

        return res.status(201).json({
            success: true,
            message: "Knowledge Base created successfully",
            data: knowledgeBase
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Knowledge Base with this name already exists"
            });
        }

        console.error("Create Knowledge Base Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};



//GET

export const getAllKnowledgeBases = async (req, res) => {
    try {
        const organizationId = req.user.organizationId;

        const knowledgeBases = await KnowledgeBase.find({
            organizationId,
            isActive: true
        })
            .populate("createdBy", "fullName email")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            total: knowledgeBases.length,
            data: knowledgeBases
        });

    } catch (error) {
        console.error("Get All Knowledge Bases Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};


//GET By Id

export const getKnowledgeBaseById = async (req, res) => {
    try {
        const { knowledgeBaseId } = req.params;

        // Validate MongoDB ObjectId
        if (!mongoose.Types.ObjectId.isValid(knowledgeBaseId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Knowledge Base ID"
            });
        }

        // Find active Knowledge Base within logged-in user's organization
        const knowledgeBase = await KnowledgeBase.findOne({
            _id: knowledgeBaseId,
            organizationId: req.user.organizationId,
            isActive: true
        }).populate("createdBy", "fullName email");

        if (!knowledgeBase) {
            return res.status(404).json({
                success: false,
                message: "Knowledge Base not found"
            });
        }

        return res.status(200).json({
            success: true,
            data: knowledgeBase
        });

    } catch (error) {
        console.error("Get Knowledge Base By ID Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};


//Patch

export const updateKnowledgeBase = async (req, res) => {
    try {
        const { knowledgeBaseId } = req.params;
        const { name, description, accessControl } = req.body;

        // Validate Knowledge Base ID
        if (!mongoose.Types.ObjectId.isValid(knowledgeBaseId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Knowledge Base ID"
            });
        }

        // Validate at least one field
        if (
            name === undefined &&
            description === undefined &&
            accessControl === undefined
        ) {
            return res.status(400).json({
                success: false,
                message: "At least one field is required to update"
            });
        }

        // Find Knowledge Base within organization
        const knowledgeBase = await KnowledgeBase.findOne({
            _id: knowledgeBaseId,
            organizationId: req.user.organizationId
        });

        if (!knowledgeBase) {
            return res.status(404).json({
                success: false,
                message: "Knowledge Base not found"
            });
        }

        // Validate and update name
        if (name !== undefined) {
            if (typeof name !== "string" || !name.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Knowledge Base name is required"
                });
            }

            knowledgeBase.name = name.trim();
        }

        // Validate and update description
        if (description !== undefined) {
            if (typeof description !== "string") {
                return res.status(400).json({
                    success: false,
                    message: "Description must be a string"
                });
            }

            knowledgeBase.description = description.trim();
        }

        // Validate and update access control
        if (accessControl !== undefined) {
            const allowedAccess = ["ORGANIZATION", "RESTRICTED"];

            if (!allowedAccess.includes(accessControl)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid access control value",
                    allowedAccess
                });
            }

            knowledgeBase.accessControl = accessControl;
        }

        await knowledgeBase.save();

        return res.status(200).json({
            success: true,
            message: "Knowledge Base updated successfully",
            data: knowledgeBase
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Knowledge Base with this name already exists"
            });
        }

        console.error("Update Knowledge Base Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};


//delete

export const deleteKnowledgeBase = async (req, res) => {
    try {
        const { knowledgeBaseId } = req.params;

        // Validate Knowledge Base ID
        if (!mongoose.Types.ObjectId.isValid(knowledgeBaseId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Knowledge Base ID"
            });
        }

        // Find Knowledge Base within organization
        const knowledgeBase = await KnowledgeBase.findOne({
            _id: knowledgeBaseId,
            organizationId: req.user.organizationId
        });

        if (!knowledgeBase) {
            return res.status(404).json({
                success: false,
                message: "Knowledge Base not found"
            });
        }

        if (!knowledgeBase.isActive) {
            return res.status(400).json({
                success: false,
                message: "Knowledge Base is already deleted"
            });
        }

        // Soft delete
        knowledgeBase.isActive = false;

        await knowledgeBase.save();

        return res.status(200).json({
            success: true,
            message: "Knowledge Base deleted successfully"
        });

    } catch (error) {
        console.error("Delete Knowledge Base Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

