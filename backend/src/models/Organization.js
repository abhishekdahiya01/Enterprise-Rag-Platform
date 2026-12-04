import mongoose, { mongo } from "mongoose";
import { email } from "zod";
import { lowercase, required } from "zod/mini";

const organizationSchema = new mongoose.Schema(
    {
        name:{
            type: String,
            required: true,
            trim: true
        },

        slug:{
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            lowercase: true,
            trim: true
        },

        isActive: {
            type: Boolean,
            default: true
        }

    },
    {
        timestamps: true
    }
);

const Organization = mongoose.model("organization", organizationSchema);

export default Organization;