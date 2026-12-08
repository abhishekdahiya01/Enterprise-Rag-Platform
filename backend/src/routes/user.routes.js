import express from "express";

import { 
    createUser,
    getAllUsers
} from "../controllers/user.controller.js";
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


//Get users
router.get(
    "/",
    verifyToken,
    authorizeRoles("ORG_ADMIN"),
    getAllUsers
)

export default router;