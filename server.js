
import express from "express";
import dotenv from "dotenv";
import cors from "cors";

import http from "http";
import { Server } from "socket.io";

import connectDB from "./config/db.js";

import authRoutes from "./routes/authRoutes.js";
import studyRoutes from "./routes/studyRoutes.js";
import studySessionRoutes from "./routes/studySessionRoutes.js";
import analyticsRoutes from "./routes/analyticsRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import quizRoutes from "./routes/quizRoutes.js";
import resourceRoutes from "./routes/resourceRoutes.js";
import resumeRoutes from "./routes/resumeRoutes.js";
import placementRoutes from "./routes/placementRoutes.js";
import interviewRoutes from "./routes/interviewRoutes.js";
import settingsRoutes from "./routes/settingsRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";

dotenv.config();

const app = express();

const server = http.createServer(app);

app.use(cors({
  origin: process.env.CLIENT_URL
}));

app.use(express.json());

const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL,
    methods: ["GET", "POST"]
  }
});

// Message ID ke against sender ki Socket ID store karna
const messageOwners = new Map();

// Existing API routes
app.use("/api/auth", authRoutes);
app.use("/api/study", studyRoutes);
app.use("/api/study-sessions", studySessionRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/quizzes", quizRoutes);
app.use("/api/resources", resourceRoutes);
app.use("/api/resume", resumeRoutes);
app.use("/api/placement", placementRoutes);
app.use("/api/interviews", interviewRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/chat", chatRoutes);

// Study route testing
app.get("/test-study", (req, res) => {
  res.json({
    success: true,
    message: "Study route testing successful"
  });
});

// Analytics route testing
app.get("/test-analytics", (req, res) => {
  res.json({
    success: true,
    message: "Analytics route testing successful"
  });
});

// Backend testing route
app.get("/", (req, res) => {
  res.send("AI Campus Copilot Backend Running Successfully");
});

// Student ko meeting room se remove karne ka function
function leaveRoom(socket) {
  const roomId = socket.data.roomId;

  if (!roomId) return;

  // Baaki students ko batana ki student leave kar gaya
  socket.to(roomId).emit("user-left", {
    socketId: socket.id
  });

  socket.leave(roomId);

  socket.data.roomId = null;
}

// Jab koi student Socket.IO se connect karega
io.on("connection", (socket) => {

  console.log("Socket connected:", socket.id);

  // Student meeting room join karega
  socket.on("join-room", ({ roomId, userName }) => {

    if (!roomId || typeof roomId !== "string") return;

    // Agar student pehle kisi room mein hai
    if (socket.data.roomId) {
      leaveRoom(socket);
    }

    // Room mein kitne students hain check karna
    const room = io.sockets.adapter.rooms.get(roomId);
    const roomSize = room ? room.size : 0;

    // Maximum 5 students allow karna
    if (roomSize >= 5) {
      socket.emit("room-full");
      return;
    }

    // Student ko room mein join karana
    socket.join(roomId);

    socket.data.roomId = roomId;
    socket.data.userName = userName || "Student";

    // Existing students ki list lena
    const roomUsers = Array.from(
      io.sockets.adapter.rooms.get(roomId) || []
    )
      .filter((id) => id !== socket.id)
      .map((id) => ({
        socketId: id,
        userName: io.sockets.sockets.get(id)?.data.userName || "Student"
      }));

    // Naye student ko existing students ki list bhejna
    socket.emit("room-users", roomUsers);

    // Existing students ko naye student ki information bhejna
    socket.to(roomId).emit("user-joined", {
      socketId: socket.id,
      userName: socket.data.userName
    });

    console.log(`${socket.data.userName} joined room ${roomId}`);
  });

  // Video connection ke liye offer bhejna
  socket.on("webrtc-offer", ({ targetId, offer }) => {
    if (!targetId || !offer) return;

    io.to(targetId).emit("webrtc-offer", {
      senderId: socket.id,
      offer
    });
  });

  // Video connection ka answer bhejna
  socket.on("webrtc-answer", ({ targetId, answer }) => {
    if (!targetId || !answer) return;

    io.to(targetId).emit("webrtc-answer", {
      senderId: socket.id,
      answer
    });
  });

  // Network connection ki information bhejna
  socket.on("ice-candidate", ({ targetId, candidate }) => {
    if (!targetId || !candidate) return;

    io.to(targetId).emit("ice-candidate", {
      senderId: socket.id,
      candidate
    });
  });

  // Meeting ke students ko live message bhejna
  socket.on("send-message", (data) => {

    const { roomId, message } = data || {};

    // Empty message ya invalid room ko ignore karna
    if (
      !roomId ||
      roomId !== socket.data.roomId ||
      typeof message !== "string" ||
      !message.trim()
    ) {
      return;
    }

    // Har message ki unique ID banana
    const messageId = `${Date.now()}-${socket.id}`;

    // Message bhejne wale student ki Socket ID save karna
    messageOwners.set(messageId, socket.id);

    // Message ko room ke sabhi students tak bhejna
    io.to(roomId).emit("receive-message", {
      id: messageId,
      senderId: socket.id,
      userName: socket.data.userName || "Student",
      message: message.trim(),
      time: new Date().toLocaleTimeString()
    });
  });

  // Message sirf apni chat se delete karna
  socket.on("delete-for-me", (data) => {

    const { messageId } = data || {};

    if (!messageId) return;

    // Sirf current student ki chat se message remove karna
    socket.emit("message-deleted-for-me", {
      messageId
    });
  });

  // Message sabhi students ki chat se delete karna
  socket.on("delete-for-everyone", (data) => {

    const { roomId, messageId } = data || {};

    // Room aur message ki validity check karna
    if (
      !roomId ||
      roomId !== socket.data.roomId ||
      !messageId
    ) {
      return;
    }

    // Check karna ki message isi student ne bheja hai
    if (messageOwners.get(messageId) !== socket.id) {
      return;
    }

    // Room ke sabhi students ki chat se message remove karna
    io.to(roomId).emit("message-deleted-for-everyone", {
      messageId
    });

    // Message ki owner information remove karna
    messageOwners.delete(messageId);
  });

  // Student meeting leave karega
  socket.on("leave-room", () => {
    leaveRoom(socket);
  });

  // Student disconnect hone par room se remove karna
  socket.on("disconnecting", () => {
    leaveRoom(socket);
  });

  // Disconnect hone par message show karna
  socket.on("disconnect", () => {
    console.log("Socket disconnected:", socket.id);
  });
});

// MongoDB connect karna
connectDB();

// Backend ka port
const PORT = process.env.PORT || 5000;

// Backend server start karna
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
