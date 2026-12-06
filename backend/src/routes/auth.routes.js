import express from "express";
import { registerOrganization } from "../controllers/auth.controller.js";
import { loginUser } from "../controllers/login.controller.js";
import { verifyToken } from "../middleware/auth.middleware.js";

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

export default router;