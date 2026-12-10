
import { GoogleGenAI } from "@google/genai";
import Chat from "../models/Chat.js";

// User ka message aur AI response save karna
export const sendChatMessage = async (req, res) => {
  try {
    // Frontend se message lena
    const { message } = req.body;

    // Empty message check karna
    if (!message || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please enter a message"
      });
    }

    // User ka message MongoDB mein save karna
    await Chat.create({
      user: req.user.userId,
      message: message.trim(),
      sender: "user"
    });

    let aiReply = "";
    const startTime = Date.now();

    try {
      // Environment file se Gemini API key lena
      const apiKey = process.env.GEMINI_API_KEY;

      // API key available hai ya nahi check karna
      if (!apiKey) {
        throw new Error("GEMINI_API_KEY missing in .env");
      }

      // Gemini AI initialize karna
      const ai = new GoogleGenAI({
        apiKey: apiKey
      });

      // Environment file se model name lena
      const model = process.env.GEMINI_MODEL || "gemini-3.8-flash";

      let response;

      // Gemini API ko maximum 3 attempts dena
      for (let attempt = 1; attempt <= 3; attempt++) {
        try {
          console.log(`Gemini API attempt: ${attempt}`);

          // Gemini se AI response generate karna
          response = await ai.models.generateContent({
            model: model,
            contents: message.trim()
          });

          // Empty response check karna
          if (!response.text || !response.text.trim()) {
            throw new Error("Empty AI response");
          }

          // Response successful hone par loop stop karna
          break;

        } catch (error) {
          // Actual Gemini error terminal mein show karna
          console.log("Gemini Error:", {
            message: error.message,
            status: error.status,
            code: error.code
          });

          // Last attempt par error throw karna
          if (attempt === 3) {
            throw error;
          }

          // Agli attempt se pehle wait karna
          const delay = attempt * 2000;

          console.log(`Retrying after ${delay / 1000} seconds`);

          await new Promise(resolve => setTimeout(resolve, delay));
        }
      }

      // Gemini ka final response lena
      aiReply = response.text;

    } catch (error) {
      // Teeno attempts fail hone par fallback response dena
      console.log("AI Service Failed:", error.message);

      aiReply = "Sorry, AI Assistant is temporarily unavailable. Please try again after some time.";
    }

    // AI response generate hone ka time calculate karna
    const responseTime = (Date.now() - startTime) / 1000;

    // AI ka reply MongoDB mein save karna
    await Chat.create({
      user: req.user.userId,
      message: aiReply,
      sender: "ai"
    });

    // Frontend ko response bhejna
    return res.status(200).json({
      success: true,
      reply: aiReply,
      responseTime
    });

  } catch (error) {
    // Chat controller ka error handle karna
    console.log("Chat Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "AI response generate nahi ho paya"
    });
  }
};

// User ki purani chat fetch karna
export const getChatHistory = async (req, res) => {
  try {
    // Login user ki chat history find karna
    const chats = await Chat.find({
      user: req.user.userId
    }).sort({ createdAt: 1 });

    // Chat history frontend ko bhejna
    return res.status(200).json({
      success: true,
      chats
    });

  } catch (error) {
    // Chat history error handle karna
    console.log("Chat History Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Chat history fetch nahi ho payi"
    });
  }
};

// User ki chat history delete karna
export const clearChatHistory = async (req, res) => {
  try {
    // Login user ki saari chats delete karna
    await Chat.deleteMany({
      user: req.user.userId
    });

    // Success response bhejna
    return res.status(200).json({
      success: true,
      message: "Chat history cleared"
    });

  } catch (error) {
    // Delete error handle karna
    console.log("Clear Chat Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Chat history delete nahi ho payi"
    });
  }
};
