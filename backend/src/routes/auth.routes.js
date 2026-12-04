import express from "express";
import { registerOrganization } from "../controllers/auth.controller.js";

const router = express.Router();

router.post("/register", registerOrganization);

export default router;