
// import pool from "../config/db.js";

// // Get conversation messages
// export const getMessagesService = async (conversationId, userId) => {

//     // Check user is a member of this conversation
//     const memberResult = await pool.query(
//         `SELECT id
//          FROM conversation_members
//          WHERE conversation_id = $1
//          AND user_id = $2`,
//         [conversationId, userId]
//     );

//     if (memberResult.rows.length === 0) {
//         const error = new Error("You are not a member of this conversation");
//         error.statusCode = 403;
//         throw error;
//     }

//     // Fetch messages
//     const result = await pool.query(
//         `SELECT
//             m.id,
//             m.conversation_id,
//             m.sender_id,
//             m.message,
//             m.created_at,
//             u.name AS sender_name,
//             u.username AS sender_username

//          FROM messages m

//          JOIN users u
//             ON u.id = m.sender_id

//          WHERE m.conversation_id = $1

//          ORDER BY m.created_at ASC, m.id ASC

//          LIMIT 50`,
//         [conversationId]
//     );

//     return result.rows;
// };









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
        const error = new Error(
            "You are not a member of this conversation"
        );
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


// Send conversation message
export const sendMessageService = async (
    conversationId,
    userId,
    message
) => {

    // Check conversation members
    const memberResult = await pool.query(
        `SELECT user_id
         FROM conversation_members
         WHERE conversation_id = $1`,
        [conversationId]
    );

    if (memberResult.rows.length === 0) {
        const error = new Error("Conversation not found");
        error.statusCode = 404;
        throw error;
    }

    // Check sender membership
    const isMember = memberResult.rows.some(
        (member) => Number(member.user_id) === Number(userId)
    );

    if (!isMember) {
        const error = new Error(
            "You are not a member of this conversation"
        );
        error.statusCode = 403;
        throw error;
    }

    // Insert message into database
    const result = await pool.query(
        `INSERT INTO messages (
            conversation_id,
            sender_id,
            message
        )
        VALUES ($1, $2, $3)
        RETURNING
            id,
            conversation_id,
            sender_id,
            message,
            created_at`,
        [conversationId, userId, message]
    );

    // Get sender information
    const userResult = await pool.query(
        `SELECT name, username
         FROM users
         WHERE id = $1`,
        [userId]
    );

    // Update conversation activity
    await pool.query(
        `UPDATE conversations
         SET updated_at = CURRENT_TIMESTAMP
         WHERE id = $1`,
        [conversationId]
    );

    return {
        message: {
            ...result.rows[0],
            sender_name: userResult.rows[0].name,
            sender_username: userResult.rows[0].username
        },

        memberIds: memberResult.rows.map(
            (member) => Number(member.user_id)
        )
    };
};
