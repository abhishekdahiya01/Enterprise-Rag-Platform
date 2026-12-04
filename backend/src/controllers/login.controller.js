import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Organization from "../models/Organization.js";

export const loginUser  = async (req, res) =>{
    try{
        const {email, password} = req.body;

        //validation required fields
        if(!email || !password){
            
        }
    }catch{

    }
}