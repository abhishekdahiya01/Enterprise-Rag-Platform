import mongoose from "mongoose";


const userSchema = new mongoose.Schema(
    {
        fullName: {
            type: String,
            required:  true,
            trim: true,
        },

        email: {
            type: String,
            required: true,
            lowercase: true,
            trim: true,
        },

        password: {
            type: String,
            required: true,
            select: false
        },

        role: {
            type: String,
            enum: [
                "SUPER_ADMIN",
                "ORG_ADMIN",
                "KNOWLEDGE_MANAGER",
                "EMPLOYEE"
            ],
            default: "EMPLOYEE"
        },

        organizationId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Organization",
            default: null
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

userSchema.index(
    {email: 1, organizationId: 1 },
    {unique: true}
)

const User = mongoose.model("User", userSchema);

export default User;