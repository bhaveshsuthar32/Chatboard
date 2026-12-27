


// const initializeChatSocket = (io) => {

//     io.on("connection", (socket) => {

//         console.log("User connected:", socket.id);

//         socket.on("disconnect", () => {
//             console.log("User disconnected:", socket.id);
//         });

//     });

// };

// export default initializeChatSocket;







// import jwt from "jsonwebtoken";

// const initializeChatSocket = (io) => {

//     // Socket authentication
//     io.use((socket, next) => {
//         try {
//             const token = socket.handshake.auth?.token;

//             if (!token) {
//                 return next(new Error("Access token required"));
//             }

//             const decoded = jwt.verify(
//                 token,
//                 process.env.ACCESS_TOKEN
//             );

//             if (!decoded.id) {
//                 return next(new Error("Invalid user token"));
//             }

//             socket.user = decoded;

//             next();

//         } catch (error) {
//             next(new Error("Invalid or expired token"));
//         }
//     });

//     // User connected
//     io.on("connection", (socket) => {

//         console.log(`Authenticated user connected: ${socket.user.id}`);

//         socket.on("disconnect", () => {
//             console.log(`User disconnected: ${socket.user.id}`);
//         });

//     });

// };

// export default initializeChatSocket;








// import jwt from "jsonwebtoken";

// const initializeChatSocket = (io) => {

//     // Socket authentication
//     io.use((socket, next) => {
//         try {
//             const token = socket.handshake.auth?.token;

//             if (!token) {
//                 return next(new Error("Access token required"));
//             }

//             const decoded = jwt.verify(
//                 token,
//                 process.env.ACCESS_TOKEN
//             );

//             if (!decoded.id) {
//                 return next(new Error("Invalid user token"));
//             }

//             socket.user = decoded;

//             next();

//         } catch (error) {
//             next(new Error("Invalid or expired token"));
//         }
//     });

//     // User connected
//     io.on("connection", (socket) => {

//         console.log(`User connected: ${socket.user.id}`);

//         // Join personal room
//         socket.join(`user_${socket.user.id}`);

//         console.log(`User joined room: user_${socket.user.id}`);

//         // Disconnect
//         socket.on("disconnect", () => {
//             console.log(`User disconnected: ${socket.user.id}`);
//         });

//     });

// };

// export default initializeChatSocket;













import jwt from "jsonwebtoken";
import { sendMessageService } from "../services/message.service.js";

// Track active socket connections per user
const onlineUsers = new Map();

const initializeChatSocket = (io) => {

    // Socket authentication
    io.use((socket, next) => {
        try {
            const token = socket.handshake.auth?.token;

            if (!token) {
                return next(new Error("Access token required"));
            }

            const decoded = jwt.verify(
                token,
                process.env.ACCESS_TOKEN
            );

            if (!decoded.id) {
                return next(new Error("Invalid user token"));
            }

            socket.user = decoded;
            next();

        } catch (error) {
            next(new Error("Invalid or expired token"));
        }
    });

    // User connected
    io.on("connection", (socket) => {

        const userId = Number(socket.user.id);

        console.log(`User connected: ${userId}`);

        // Join personal room
        socket.join(`user_${userId}`);

        // Track active connections
        const count = onlineUsers.get(userId) || 0;
        onlineUsers.set(userId, count + 1);

        // Send current online users to this socket
        socket.emit("online_users", [...onlineUsers.keys()]);

        // Broadcast online status
        if (count === 0) {
            io.emit("user_status", {
                userId,
                status: "online"
            });
        }

        // Send message
        socket.on("send_message", async (data, callback) => {
            try {
                const { conversationId, message } = data || {};

                if (
                    !Number.isInteger(Number(conversationId)) ||
                    Number(conversationId) <= 0
                ) {
                    throw new Error("Invalid conversation ID");
                }

                if (
                    typeof message !== "string" ||
                    !message.trim()
                ) {
                    throw new Error("Message cannot be empty");
                }

                const result = await sendMessageService(
                    Number(conversationId),
                    userId,
                    message.trim()
                );

                // Deliver to all conversation members
                result.memberIds.forEach((memberId) => {
                    io.to(`user_${memberId}`).emit(
                        "receive_message",
                        result.message
                    );
                });

                if (typeof callback === "function") {
                    callback({
                        success: true,
                        data: result.message
                    });
                }

            } catch (error) {
                console.error("SOCKET MESSAGE ERROR:", error);

                if (typeof callback === "function") {
                    callback({
                        success: false,
                        message: error.message || "Message sending failed"
                    });
                }
            }
        });

        // User disconnected
        socket.on("disconnect", () => {

            const activeCount = onlineUsers.get(userId) || 0;

            if (activeCount <= 1) {
                onlineUsers.delete(userId);

                io.emit("user_status", {
                    userId,
                    status: "offline"
                });

                console.log(`User offline: ${userId}`);

            } else {
                onlineUsers.set(userId, activeCount - 1);
            }
        });

    });

};

export default initializeChatSocket;
