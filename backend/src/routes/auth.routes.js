import express from "express";
import { registerOrganization } from "../controllers/auth.controller.js";
import { loginUser } from "../controllers/login.controller.js";
import { verifyToken } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";

const router = express.Router();

router.post("/register", registerOrganization);

//login
router.post("/login", loginUser);

//Proteced test route
router.get("/protected", verifyToken, (req, res) =>{
    return res.status(200).json({
        success: true,
        message: "You have accessed a protected route",
        user: req.use
    });
});

// Only ORG_ADMIN cas access
router.get(
    "/admin-only",
    verifyToken,
    authorizeRoles("ORG_ADMIN"),
    (req,res)=>{
        return res.status(200).json({
            success: true,
            message: "Welcome ORG_ADMIN",
            user: req.user
        });
    }
);

router.get("/test", (req, res) => {
    return res.status(200).json({
        success: true,
        message: "Auth routes are working"
    });
});

export default router;