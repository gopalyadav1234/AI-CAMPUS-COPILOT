
import express from "express";

// Authentication middleware import karna
import protect from "../middleware/authMiddleware.js";

// Chat controller functions import karna
import {
  sendChatMessage,
  getChatHistory,
  clearChatHistory
} from "../controllers/chatController.js";

const router = express.Router();

// AI ko message send karna
router.post("/message", protect, sendChatMessage);

// Purani chat history fetch karna
router.get("/history", protect, getChatHistory);

// Chat history clear karna
router.delete("/clear", protect, clearChatHistory);

export default router;
