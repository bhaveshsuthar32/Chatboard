
import pool from "../config/db.js";

export const getAllUsers = async (req, res) => {
  try {
    const currentUserId = req.user.id;

    const result = await pool.query(
      `SELECT id, name, username, email, profile_image
       FROM users
       WHERE id != $1
       ORDER BY name ASC`,
      [currentUserId]
    );

    return res.status(200).json({
      success: true,
      message: "Users fetched successfully",
      users: result.rows,
    });
  } catch (error) {
    console.error("Get users error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch users",
    });
  }
};
