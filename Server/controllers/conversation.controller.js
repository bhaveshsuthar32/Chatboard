
// import {
//     createConversationService,
//     getUserConversationsService
// } from "../services/conversation.service.js";

import { createConversationService, getUserConversationsService } from "../services/conversation.service.js";


// Create Conversation
export const createConversation = async (req, res) => {
    try {
        const userId = req.user.id;
        const { receiverId } = req.body;

        if (!receiverId) {
            return res.status(400).json({
                success: false,
                message: "Receiver ID is required"
            });
        }

        if (!Number.isInteger(Number(receiverId)) ||
            Number(receiverId) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid receiver ID"
            });
        }

        if (Number(receiverId) === Number(userId)) {
            return res.status(400).json({
                success: false,
                message: "You cannot chat with yourself"
            });
        }

        const conversation = await createConversationService(
            userId,
            Number(receiverId)
        );

        return res.status(conversation.isNew ? 201 : 200).json({
            success: true,
            message: conversation.isNew
                ? "Conversation created successfully"
                : "Conversation already exists",
            data: conversation
        });

    } catch (error) {
        console.error("CREATE CONVERSATION ERROR:", error);

        if (error.message === "Receiver user not found") {
            return res.status(404).json({
                success: false,
                message: error.message
            });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to create conversation"
        });
    }
};


// Get User Conversations
export const getUserConversations = async (req, res) => {
    try {
        const userId = req.user.id;

        const conversations = await getUserConversationsService(userId);

        return res.status(200).json({
            success: true,
            message: "Conversations fetched successfully",
            data: conversations
        });

    } catch (error) {
        console.error("GET CONVERSATIONS ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch conversations"
        });
    }
};
