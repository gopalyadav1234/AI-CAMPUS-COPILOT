
import { useState, useEffect } from "react";
import { Send, Bot, User, Trash2 } from "lucide-react";

import {
  sendChatMessage,
  getChatHistory,
  clearChatHistory
} from "../Services/ChatService";

function Chat() {

  // Messages store karne ke liye
  const [messages, setMessages] = useState([
    {
      text: "Hello! Welcome to AI Campus Copilot. How can I help you?",
      sender: "ai"
    }
  ]);

  // Input message store karna
  const [input, setInput] = useState("");

  // Loading state manage karna
  const [loading, setLoading] = useState(false);

  // Purani chat load karna
  useEffect(() => {
    const loadChat = async () => {
      try {
        const data = await getChatHistory();

        if (data.chats && data.chats.length > 0) {
          setMessages(
            data.chats.map((chat) => ({
              text: chat.message,
              sender: chat.sender
            }))
          );
        }
      } catch (error) {
        console.log("Chat history error:", error.message);
      }
    };

    loadChat();
  }, []);

  // AI ko message send karna
  const sendMessage = async () => {

    if (!input.trim() || loading) return;

    // User ka message store karna
    const message = input.trim();

    setMessages((prev) => [
      ...prev,
      {
        text: message,
        sender: "user"
      }
    ]);

    // Input empty karna
    setInput("");

    // Loading start karna
    setLoading(true);

    try {
      // Backend ko message bhejna
      const data = await sendChatMessage(message);

      // AI ka real response show karna
      setMessages((prev) => [
        ...prev,
        {
          text: data.reply,
          sender: "ai"
        }
      ]);

    } catch (error) {

      // Error message show karna
      setMessages((prev) => [
        ...prev,
        {
          text: error.message || "Something went wrong",
          sender: "ai"
        }
      ]);

    } finally {
      setLoading(false);
    }
  };

  // Chat history clear karna
  const clearChat = async () => {
    try {
      await clearChatHistory();

      setMessages([
        {
          text: "Hello! Welcome to AI Campus Copilot. How can I help you?",
          sender: "ai"
        }
      ]);

    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <div className="chat-page">

      {/* Heading section */}
      <div className="chat-header">
        <div>
          <h1>AI Chat 🤖</h1>
          <p>Ask your questions and learn with AI Assistant.</p>
        </div>

        <button className="clear-btn" onClick={clearChat}>
          <Trash2 size={17} />
          Clear Chat
        </button>
      </div>

      {/* Chat messages */}
      <div className="chat-box">

        {messages.map((msg, index) => (
          <div key={index} className={`message ${msg.sender}`}>

            {/* Message icon */}
            <div className="message-icon">
              {msg.sender === "ai" ? <Bot /> : <User />}
            </div>

            {/* Message text */}
            <div className="message-text">
              <span>
                {msg.sender === "ai" ? "AI Assistant" : "You"}
              </span>

              <p>{msg.text}</p>
            </div>

          </div>
        ))}

        {/* AI response loading */}
        {loading && (
          <div className="message ai">
            <div className="message-icon">
              <Bot />
            </div>

            <div className="message-text">
              <span>AI Assistant</span>
              <p>AI is thinking...</p>
            </div>
          </div>
        )}

      </div>

      {/* Input section */}
      <div className="chat-input">

        <input
          type="text"
          placeholder="Ask anything..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") sendMessage();
          }}
        />

        <button onClick={sendMessage} disabled={loading}>
          <Send size={18} />
          Send
        </button>

      </div>

    </div>
  );
}

export default Chat;
