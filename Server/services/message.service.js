
import pool from "../config/db.js";

// Get conversation messages
export const getMessagesService = async (conversationId, userId) => {

    // Check user is a member of this conversation
    const memberResult = await pool.query(
        `SELECT id
         FROM conversation_members
         WHERE conversation_id = $1
         AND user_id = $2`,
        [conversationId, userId]
    );

    if (memberResult.rows.length === 0) {
        const error = new Error("You are not a member of this conversation");
        error.statusCode = 403;
        throw error;
    }

    // Fetch messages
    const result = await pool.query(
        `SELECT
            m.id,
            m.conversation_id,
            m.sender_id,
            m.message,
            m.created_at,
            u.name AS sender_name,
            u.username AS sender_username

         FROM messages m

         JOIN users u
            ON u.id = m.sender_id

         WHERE m.conversation_id = $1

         ORDER BY m.created_at ASC, m.id ASC

         LIMIT 50`,
        [conversationId]
    );

    return result.rows;
};
