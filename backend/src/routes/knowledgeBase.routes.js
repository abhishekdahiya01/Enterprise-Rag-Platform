
import express from "express";

import {
    createKnowledgeBase,
    getAllKnowledgeBases,
    getKnowledgeBaseById,
    updateKnowledgeBase,
    deleteKnowledgeBase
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

//get By Id
router.get(
    "/:knowledgeBaseId",
    verifyToken,
    authorizeRoles("ORG_ADMIN"),
    getKnowledgeBaseById
);

//update
router.patch(
    "/:knowledgeBaseId",
    verifyToken,
    authorizeRoles("ORG_ADMIN"),
    updateKnowledgeBase
);

//delete
router.delete(
    "/:knowledgeBaseId",
    verifyToken,
    authorizeRoles("ORG_ADMIN"),
    deleteKnowledgeBase
);
export default router;
