import pool from "../config/db.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

export const registerUser = async (req, res) => {
    const {
        name,
        username,
        email,
        password
    } = req.body;

    try {
        // 1. Validate required fields
        if (!name || !username || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        // 2. Check existing email
        const existingEmail = await pool.query(
            "SELECT id FROM users WHERE email = $1",
            [email]
        );

        if (existingEmail.rows.length > 0) {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }

        // 3. Check existing username
        const existingUsername = await pool.query(
            "SELECT id FROM users WHERE username = $1",
            [username]
        );

        if (existingUsername.rows.length > 0) {
            return res.status(409).json({
                success: false,
                message: "Username already taken"
            });
        }

        // 4. Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // 5. Insert user
        const result = await pool.query(
            `INSERT INTO users
            (name, username, email, password)
            VALUES ($1, $2, $3, $4)
            RETURNING id, name, username, email, profile_image, created_at`,
            [name, username, email, hashedPassword]
        );

        // 6. Response
        return res.status(201).json({
            success: true,
            message: "User registered successfully",
            user: result.rows[0]
        });

    } catch (error) {
        console.error("REGISTER ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "User registration failed"
        });
    }
};




export const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        // 1. Validate required fields
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        // 2. Find user
        const result = await pool.query(
            `SELECT * FROM users WHERE email = $1`,
            [email]
        );

        const user = result.rows[0];

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        // 3. Compare password
        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        // 4. JWT Payload
        const payload = {
            id: user.id,
            name: user.name,
            username: user.username,
            email: user.email
        };

        // 5. Generate Access Token
        const accessToken = jwt.sign(
            payload,
            process.env.ACCESS_TOKEN,
            { expiresIn: "30m" }
        );

        // 6. Generate Refresh Token
        const refreshToken = jwt.sign(
            payload,
            process.env.REFRESH_TOKEN,
            { expiresIn: "7d" }
        );

        // 7. Response
        return res.status(200).json({
            success: true,
            message: "Login successful",
            data: {
                user: {
                    id: user.id,
                    name: user.name,
                    username: user.username,
                    email: user.email,
                    profile_image: user.profile_image
                },
                accessToken,
                refreshToken
            }
        });

    } catch (error) {
        console.error("LOGIN ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "User login failed"
        });
    }
};




export const refreshAccessToken = async (req, res) => {
    try {
        const { refreshToken } = req.body;

        // 1. Validate refresh token
        if (!refreshToken) {
            return res.status(401).json({
                success: false,
                message: "Refresh token required"
            });
        }

        // 2. Verify refresh token
        jwt.verify(
            refreshToken,
            process.env.REFRESH_TOKEN,
            async (err, decoded) => {

                if (err) {
                    return res.status(403).json({
                        success: false,
                        message: "Invalid or expired refresh token"
                    });
                }

                // 3. Check whether user still exists
                const result = await pool.query(
                    `SELECT id, name, username, email, profile_image
                     FROM users WHERE id = $1`,
                    [decoded.id]
                );

                const user = result.rows[0];

                if (!user) {
                    return res.status(401).json({
                        success: false,
                        message: "User no longer exists"
                    });
                }

                // 4. Generate new access token
                const payload = {
                    id: user.id,
                    name: user.name,
                    username: user.username,
                    email: user.email
                };

                const newAccessToken = jwt.sign(
                    payload,
                    process.env.ACCESS_TOKEN,
                    { expiresIn: "30m" }
                );

                // 5. Response
                return res.status(200).json({
                    success: true,
                    message: "Access token refreshed successfully",
                    data: {
                        user,
                        accessToken: newAccessToken,
                        refreshToken
                    }
                });
            }
        );

    } catch (error) {
        console.error("REFRESH TOKEN ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Token refresh failed"
        });
    }
};



