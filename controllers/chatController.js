
import { GoogleGenAI } from "@google/genai";
import Chat from "../models/Chat.js";

// Gemini AI client
const getAI = () => {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error("Gemini API key missing in .env");
  }

  return new GoogleGenAI({ apiKey });
};

// Get logged-in user ID
const getUserId = (req) => {
  return req.user?.id || req.user?._id || req.user?.userId;
};

// Send Chat Message
export const sendChatMessage = async (req, res) => {
  try {
    const { message } = req.body;
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "User ID not found. Please login again."
      });
    }

    if (!message || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please enter a message"
      });
    }

    // Save user message
    await Chat.create({
      user: userId,
      sender: "user",
      message: message.trim()
    });

    // Get previous messages
    const previousChats = await Chat.find({ user: userId })
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    const history = previousChats.reverse().map((chat) => ({
      role: chat.sender === "user" ? "user" : "model",
      parts: [{ text: chat.message }]
    }));

    // Generate Gemini response
    const ai = getAI();

    const startTime = Date.now();

    const result = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
      contents: history,
      config: {
        systemInstruction: `
You are AI Campus Copilot.

Explain topics in simple English.
Use headings and numbered steps.
Give easy examples.
Keep answers clear and beginner friendly.
`,
        maxOutputTokens: 800,
        temperature: 0.5
      }
    });

    const reply = result.text;

    if (!reply) {
      throw new Error("Gemini returned an empty response");
    }

    const responseTime = Date.now() - startTime;

    // Save AI response
    await Chat.create({
      user: userId,
      sender: "ai",
      message: reply
    });

    return res.status(200).json({
      success: true,
      reply,
      responseTime
    });

  } catch (error) {
    console.error("GEMINI ERROR:", error.message);

    return res.status(500).json({
      success: false,
      message: "AI response generate nahi ho paya.",
      error: error.message
    });
  }
};


// Get Chat History
export const getChatHistory = async (req, res) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "User ID not found"
      });
    }

    const chats = await Chat.find({ user: userId })
      .sort({ createdAt: 1 });

    return res.status(200).json({
      success: true,
      chats
    });

  } catch (error) {
    console.error("HISTORY ERROR:", error.message);

    return res.status(500).json({
      success: false,
      message: "Chat history fetch nahi hui"
    });
  }
};


// Clear Chat History
export const clearChatHistory = async (req, res) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "User ID not found"
      });
    }

    await Chat.deleteMany({ user: userId });

    return res.status(200).json({
      success: true,
      message: "Chat history cleared successfully"
    });

  } catch (error) {
    console.error("CLEAR ERROR:", error.message);

    return res.status(500).json({
      success: false,
      message: "Chat history clear nahi hui"
    });
  }
};
