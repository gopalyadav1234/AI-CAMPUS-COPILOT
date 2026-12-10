
import { io } from "socket.io-client";

// Backend server ka URL
const SOCKET_URL = "http://localhost:5000";

// Socket connection create kiya
const socket = io(SOCKET_URL, {
  autoConnect: false
});

// Backend se connect karne ka function
export const connectSocket = () => {
  if (!socket.connected) {
    socket.connect();
  }
};

// Meeting room join karne ka function
export const joinRoom = (roomId, userName) => {
  socket.emit("join-room", {
    roomId,
    userName
  });
};

// Meeting room leave karne ka function
export const leaveRoom = () => {
  socket.emit("leave-room");
};

// Socket disconnect karne ka function
export const disconnectSocket = () => {
  socket.disconnect();
};

// Socket object export kiya
export default socket;
