import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Organization from "../models/Organization.js";

export const loginUser  = async (req, res) =>{
    try{
        const {email, password} = req.body;

        //validation required fields
        if(!email || !password){
            return res.status(400).json({
                success: false,
                message: "Email and password are  required"
            });
        }

        //Find the user by email
        const user = await User.findOne({
            email: email.trim().toLowerCase()
        }).select("+password");

        if(!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or Password"
            });
        }

        //check  whether user is active
        if(!user.isActive){
            return res.status(403).json({
                success: false,
                massege: "Your account is inactive"
            });
        }

        //check organization status
        const organization = await Organization.findById(
            user.organizationId

        );

        if(!organization || !organization.isActive){
            return res.status(403).json({
                success: false,
                message: "organization is inactive or not found"
            });
        }

        //compare password
        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        if(!isPasswordValid){
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        //Generate JWT token
        const token = jwt.sign(
            {
                useId: user._idtoString(),
                organizationId: user.organizationId.toString(),
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                explresIn: process.env.JWT_EXPIRES_IN || "1d"
            }
        );

        return res.status(200).json({
            success: true,
            message: "Loging successful",
            data: {
                token,
                user:{
                    id: user._id,
                    fullname: user.fullName,
                    email: user.email,
                    role: user.role,
                    organizatinId: user.organizationId
                }
            }
        });
    }catch(error){
        console.error("Login Error", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });

    }
};