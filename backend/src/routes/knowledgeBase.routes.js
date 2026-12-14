
import express from "express";

import {
    createKnowledgeBase,
    getAllKnowledgeBases
} from "../controllers/knowledgeBase.controller.js";

import { verifyToken } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";

const router = express.Router();

//post
router.post(
    "/",
    verifyToken,
    authorizeRoles("ORG_ADMIN"),
    createKnowledgeBase
);

//get
router.get(
    "/",
    verifyToken,
    authorizeRoles("ORG_ADMIN"),
    getAllKnowledgeBases
);

export default router;
