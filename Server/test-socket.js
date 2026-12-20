





import { io } from "socket.io-client";

const socket = io("http://127.0.0.1:4000", {
    auth: {
        token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwibmFtZSI6IkJoYXZlc2ggU3V0aGFyIiwidXNlcm5hbWUiOiJiaGF2ZXNoMTIzIiwiZW1haWwiOiJiaGF2ZXNoMTIzQGdtYWlsLmNvbSIsImlhdCI6MTc5Nzc2NzAxMSwiZXhwIjoxNzk3NzY4ODExfQ.PinIr3rC3HhGgE5MNcc8ioFxbxzgvUzNtd11ugSRkig"
    },
    transports: ["websocket"],
    reconnection: false,
    timeout: 10000
});

socket.on("connect", () => {
    console.log("Connected successfully!");
    console.log("Socket ID:", socket.id);
});

socket.on("connect_error", (error) => {
    console.log("Connection failed:", error.message);
    console.log("Error details:", error.description || error.context);
});

socket.on("disconnect", (reason) => {
    console.log("Disconnected:", reason);
});
