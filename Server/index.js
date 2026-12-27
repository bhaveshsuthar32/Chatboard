// import express from "express";
// import dotenv from "dotenv";
// import cors from "cors";
// import { connectDB } from "./config/db.js";
// import router from "./routes/route.js";


// dotenv.config();
// const app = express();
// const PORT = process.env.PORT || 4001;

// app.use(cors());
// app.use(express.json());


// app.get("/server", (req,res)=>{
//     res.send("this is good!");
// })

// app.use("/api",router);

// const startServer = async () => {
//   await connectDB();
//   app.listen(PORT, () => {
//     console.log(`🚀 Server running on port ${PORT}`);
//   });
// };

// startServer();









import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import http from "http";
import { Server } from "socket.io";

import { connectDB } from "./config/db.js";
import router from "./routes/route.js";
import initializeChatSocket from "./sockets/chat.socket.js";
// import initializeChatSocket from "./sockets/chat.socket.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4001;

// Middlewares

// app.use(cors());

app.use(cors({
//   origin: "http://localhost:5173",
  origin: "https://chatboard-pi.vercel.app/",
  methods: ["GET", "POST", "PUT", "DELETE"],
  credentials: true,
}));

app.use(express.json());

// Test route
app.get("/server", (req, res) => {
    res.send("this is good!");
});

// API routes
app.use("/api", router);

// Create HTTP server
const server = http.createServer(app);

// Initialize Socket.IO
const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

// Initialize chat socket
initializeChatSocket(io);

// Start server
const startServer = async () => {
    try {
        await connectDB();

        server.listen(PORT, () => {
            console.log(`🚀 Server running on port ${PORT}`);
            console.log("🔌 Socket.IO is ready");
        });

    } catch (error) {
        console.error("Server startup failed:", error);
        process.exit(1);
    }
};

startServer();
