
import mongoose from "mongoose";

// Chat message ka schema
const chatSchema = new mongoose.Schema(
  {
    // Chat kis user ki hai
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    // User ya AI ka message
    message: {
      type: String,
      required: true,
      trim: true
    },

    // Message bhejne wala
    sender: {
      type: String,
      enum: ["user", "ai"],
      required: true
    }
  },
  {
    timestamps: true
  }
);

// Chat model create karna
const Chat = mongoose.model("Chat", chatSchema);

export default Chat;
