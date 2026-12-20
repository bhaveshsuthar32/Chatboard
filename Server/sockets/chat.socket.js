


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





import jwt from "jsonwebtoken";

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

        console.log(`User connected: ${socket.user.id}`);

        // Join personal room
        socket.join(`user_${socket.user.id}`);

        console.log(`User joined room: user_${socket.user.id}`);

        // Disconnect
        socket.on("disconnect", () => {
            console.log(`User disconnected: ${socket.user.id}`);
        });

    });

};

export default initializeChatSocket;
