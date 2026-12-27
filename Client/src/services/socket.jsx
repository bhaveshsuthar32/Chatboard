
import { io } from "socket.io-client";

// const socket = io("http://localhost:4000", {
//   autoConnect: false,
//   transports: ["websocket"],
// });

const socket = io("https://chatboard-kbng.vercel.app/", {
  autoConnect: false,
  transports: ["websocket"],
});

export const connectSocket = (token) => {
  socket.auth = { token };

  if (!socket.connected) {
    socket.connect();
  }

  return socket;
};

export const disconnectSocket = () => {
  socket.disconnect();
};

export default socket;
