import express from "express";
import { registerOrganization } from "../controllers/auth.controller.js";
import { loginUser } from "../controllers/login.controller.js";

const router = express.Router();

router.post("/register", registerOrganization);

//login
router.post("/login", loginUser);

export default router;