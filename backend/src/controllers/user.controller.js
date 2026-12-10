import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "../models/User.js";



//User Create 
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



//Get User
export const getAllUsers = async (req, res) =>{
    try{
        //Get organization ID from logged-in user
        const organizationId = req.user.organizationId;

        //Fetch all users of this organization
        const users = await User.find({
            organizationId
        })
        .select("-password")
        .sort({ createdAt: -1});

        return res.status(200).json({
            success: true,
            message: "Users fetched successfully",
            totalUsers: users.length,
            data: users
        });
    }catch(error){
        console.error("Get All Users Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};


//Get singel user show
export const getUserById = async (req, res) =>{
    try{
        //Get user id from URL params
        const {userId} =req.params;
        
        //Get organization ID from logged insert
        const organizationId = req.user.organizationId;


        //Validate MongoDB objectId
        if(!mongoose.isValidObjectId(userId)){
            return res.status(400).json({
                success: false,
                message: "Invalid user id"
            });
        }

        //Find user inside the same organization
        const user = await User.findOne({
            _id: userId,
            organizationId
        }).select("-password");

        //Check whether user exists
        if(!user){
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "user fetched successfully",
            data: user
        });
    }catch(error){
        console.error("Get  Useer By Id Error:", error.message);

    return res.status(500).json({
          success: false,
        message: "Internal server error"
    });
    }
};



//Update user 


export const updateUser = async (req, res) => {
    try {
        const { userId } = req.params;
        const { fullName, email, password, role } = req.body;

        const organizationId = req.user.organizationId;

        console.log("PATCH API HIT");

        // Validate MongoDB ObjectId
        if (!mongoose.isValidObjectId(userId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID"
            });
        }

        // Find user in same organization
        const user = await User.findOne({
            _id: userId,
            organizationId
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        // Update full name
        if (fullName !== undefined) {
            if (
                typeof fullName !== "string" ||
                fullName.trim().length < 3
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Full name must contain at least 3 characters"
                });
            }

            user.fullName = fullName.trim();
        }

        // Update email
        if (email !== undefined) {
            if (typeof email !== "string") {
                return res.status(400).json({
                    success: false,
                    message: "Invalid email address"
                });
            }

            const normalizedEmail = email.trim().toLowerCase();
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (!emailRegex.test(normalizedEmail)) {
                return res.status(400).json({
                    success: false,
                    message: "Please enter a valid email address"
                });
            }

            const existingUser = await User.findOne({
                email: normalizedEmail,
                organizationId,
                _id: { $ne: userId }
            });

            if (existingUser) {
                return res.status(409).json({
                    success: false,
                    message: "Email is already registered"
                });
            }

            user.email = normalizedEmail;
        }

        // Update password
        if (password !== undefined) {
            if (
                typeof password !== "string" ||
                password.length < 8
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Password must be at least 8 characters long"
                });
            }

            user.password = await bcrypt.hash(password, 12);
        }

        // Update role
        if (role !== undefined) {
            const allowedRoles = [
                "EMPLOYEE",
                "KNOWLEDGE_MANAGER"
            ];

            if (!allowedRoles.includes(role)) {
                return res.status(403).json({
                    success: false,
                    message: "You cannot assign this role"
                });
            }

            user.role = role;
        }

        // Save updated user
        await user.save();

        return res.status(200).json({
            success: true,
            message: "User updated successfully",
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
                message: "Email is already registered"
            });
        }

        console.error("Update User Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

//Active and UnActive

export const toggleUserStatus = async (req, res) => {
    try {
        const { userId } = req.params;
        const { isActive } = req.body;

        const organizationId = req.user.organizationId;

        // Validate MongoDB ObjectId
        if (!mongoose.isValidObjectId(userId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID"
            });
        }

        // Validate status
        if (typeof isActive !== "boolean") {
            return res.status(400).json({
                success: false,
                message: "isActive must be true or false"
            });
        }

        // Prevent admin from deactivating own account
        if (userId === req.user.userId) {
            return res.status(400).json({
                success: false,
                message: "You cannot change your own account status"
            });
        }

        // Find user in same organization
        const user = await User.findOne({
            _id: userId,
            organizationId
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        // Update status
        user.isActive = isActive;

        await user.save();

        return res.status(200).json({
            success: true,
            message: `User ${isActive ? "activated" : "deactivated"} successfully`,
            data: {
                id: user._id,
                fullName: user.fullName,
                isActive: user.isActive
            }
        });

    } catch (error) {
        console.error("Toggle User Status Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};
