
import express from "express";

import {
    loginUser,
    refreshAccessToken,
    registerUser
} from "../controllers/admin.controller.js";


import authMiddleware from "../middleware/auth.middleware.js";
import { createConversation, getUserConversations } from "../controllers/conversation.controller.js";
import { getMessages } from "../controllers/message.controller.js";
import { getAllUsers } from "../controllers/user.controller.js";


const router = express.Router();

// Authentication routes
router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/refresh", refreshAccessToken);

router.get("/users", authMiddleware, getAllUsers);
// Conversation routes
router.post("/conversations", authMiddleware, createConversation);
router.get("/conversations", authMiddleware, getUserConversations);

// Message routes
router.get("/messages/:conversationId", authMiddleware, getMessages);

export default router;
