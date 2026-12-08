import express from "express";

import { createUser } from "../controllers/user.controller.js";
import { verifyToken } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";

const router = express.Router();

//Only ORG_ADMIN can  create users
router.post(
    "/",
    verifyToken,
    authorizeRoles("ORG_ADMIN"),
    createUser
);

export default router;