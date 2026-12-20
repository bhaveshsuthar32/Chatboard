
// import {
//     getMessagesService
// } from "../services/message.service.js";

import { getMessagesService } from "../services/message.service.js";

// Get Conversation Messages
export const getMessages = async (req, res) => {
    try {
        const userId = req.user.id;
        const { conversationId } = req.params;

        // Validate conversation ID
        if (
            !/^[1-9]\d*$/.test(conversationId)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid conversation ID"
            });
        }

        const messages = await getMessagesService(
            Number(conversationId),
            userId
        );

        return res.status(200).json({
            success: true,
            message: "Messages fetched successfully",
            data: messages
        });

    } catch (error) {
        console.error("GET MESSAGES ERROR:", error);

        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "Failed to fetch messages"
        });
    }
};
