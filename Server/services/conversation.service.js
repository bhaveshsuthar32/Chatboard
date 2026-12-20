
import pool from "../config/db.js";

// Create or get existing one-to-one conversation
export const createConversationService = async (userId, receiverId) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        // 1. Check receiver exists
        const userResult = await client.query(
            "SELECT id FROM users WHERE id = $1",
            [receiverId]
        );

        if (userResult.rows.length === 0) {
            const error = new Error("Receiver user not found");
            error.statusCode = 404;
            throw error;
        }

        // 2. Check existing one-to-one conversation
        // Group conversations will be excluded
        const existingConversation = await client.query(
            `SELECT conversation_id
             FROM conversation_members
             GROUP BY conversation_id
             HAVING
                COUNT(*) = 2
                AND COUNT(*) FILTER (
                    WHERE user_id IN ($1, $2)
                ) = 2
             LIMIT 1`,
            [userId, receiverId]
        );

        // 3. Return existing conversation
        if (existingConversation.rows.length > 0) {
            await client.query("COMMIT");

            return {
                id: existingConversation.rows[0].conversation_id,
                isNew: false
            };
        }

        // 4. Create new conversation
        const conversationResult = await client.query(
            `INSERT INTO conversations
             DEFAULT VALUES
             RETURNING id`
        );

        const conversationId = conversationResult.rows[0].id;

        // 5. Add both users to conversation
        await client.query(
            `INSERT INTO conversation_members
             (conversation_id, user_id)
             VALUES ($1, $2), ($1, $3)`,
            [conversationId, userId, receiverId]
        );

        await client.query("COMMIT");

        return {
            id: conversationId,
            isNew: true
        };

    } catch (error) {
        await client.query("ROLLBACK");
        throw error;

    } finally {
        client.release();
    }
};


// Get all conversations of logged-in user
export const getUserConversationsService = async (userId) => {

    const result = await pool.query(
        `SELECT
            c.id AS conversation_id,
            c.created_at,

            u.id AS user_id,
            u.name,
            u.username,
            u.profile_image,

            last_msg.message AS last_message,
            last_msg.created_at AS last_message_time

         FROM conversations c

         JOIN conversation_members my_cm
            ON my_cm.conversation_id = c.id
            AND my_cm.user_id = $1

         JOIN conversation_members other_cm
            ON other_cm.conversation_id = c.id
            AND other_cm.user_id != $1

         JOIN users u
            ON u.id = other_cm.user_id

         LEFT JOIN LATERAL (
            SELECT
                m.message,
                m.created_at
            FROM messages m
            WHERE m.conversation_id = c.id
            ORDER BY m.created_at DESC, m.id DESC
            LIMIT 1
         ) last_msg ON true

         ORDER BY
            last_msg.created_at DESC NULLS LAST,
            c.id DESC`,
        [userId]
    );

    return result.rows;
};
