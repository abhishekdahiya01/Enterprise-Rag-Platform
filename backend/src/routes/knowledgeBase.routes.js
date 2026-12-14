
import express from "express";

import {
    createKnowledgeBase
} from "../controllers/knowledgeBase.controller.js";

import { verifyToken } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";

const router = express.Router();

router.post(
    "/",
    verifyToken,
    authorizeRoles("ORG_ADMIN"),
    createKnowledgeBase
);

export default router;
