
import React, { useState, useEffect } from "react";
import { Send, Bot, User, Trash2 } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import {
  sendChatMessage,
  getChatHistory,
  clearChatHistory
} from "../Services/ChatService";

function Chat() {
  const [messages, setMessages] = useState([
    {
      text: "Hello! Welcome to AI Campus Copilot. How can I help you?",
      sender: "ai"
    }
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(true);

  // AI ke escaped Markdown ko normal Markdown banana
  const formatMessage = (text) => {
    return String(text || "").replace(/\\([*_~`])/g, "$1");
  };

  // Previous chat history load karna
  useEffect(() => {
    let active = true;

    const loadChat = async () => {
      try {
        const data = await getChatHistory();

        if (active && data.chats && data.chats.length > 0) {
          setMessages(
            data.chats.map((chat) => ({
              text: chat.message,
              sender: chat.sender
            }))
          );
        }
      } catch (error) {
        console.log("Chat history error:", error.message);
      } finally {
        if (active) {
          setHistoryLoading(false);
        }
      }
    };

    loadChat();

    return () => {
      active = false;
    };
  }, []);

  // Message send karna
  const sendMessage = async () => {
    if (!input.trim() || loading || historyLoading) return;

    const message = input.trim();

    setMessages((prev) => [
      ...prev,
      {
        text: message,
        sender: "user"
      }
    ]);

    setInput("");
    setLoading(true);

    try {
      const data = await sendChatMessage(message);

      if (!data.reply) {
        throw new Error(data.message || "AI response not received");
      }

      setMessages((prev) => [
        ...prev,
        {
          text: data.reply,
          sender: "ai"
        }
      ]);

    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "Something went wrong";

      setMessages((prev) => [
        ...prev,
        {
          text: errorMessage,
          sender: "ai"
        }
      ]);

    } finally {
      setLoading(false);
    }
  };

  // Chat clear karna
  const clearChat = async () => {
    if (loading || historyLoading) return;

    try {
      await clearChatHistory();

      setMessages([
        {
          text: "Hello! Welcome to AI Campus Copilot. How can I help you?",
          sender: "ai"
        }
      ]);

    } catch (error) {
      alert(error.message || "Unable to clear chat");
    }
  };

  return (
    <div className="chat-page">

      {/* Header */}
      <div className="chat-header">
        <div>
          <h1>AI Chat 🤖</h1>
          <p>Ask your questions and learn with AI Assistant.</p>
        </div>

        <button
          className="clear-btn"
          onClick={clearChat}
          disabled={loading || historyLoading}
        >
          <Trash2 size={17} />
          Clear Chat
        </button>
      </div>

      {/* Chat messages */}
      <div className="chat-box">

        {messages.map((msg, index) => (
          <div
            key={index}
            className={`message ${msg.sender}`}
          >
            <div className="message-icon">
              {msg.sender === "ai" ? <Bot /> : <User />}
            </div>

            <div className="message-text">
              <span>
                {msg.sender === "ai" ? "AI Assistant" : "You"}
              </span>

              <div className="markdown-content">
                {msg.sender === "ai" ? (
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {formatMessage(msg.text)}
                  </ReactMarkdown>
                ) : (
                  <p>{msg.text}</p>
                )}
              </div>
            </div>
          </div>
        ))}

        {/* Loading */}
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

      {/* Input */}
      <div className="chat-input">
        <input
          type="text"
          placeholder="Ask anything..."
          value={input}
          disabled={historyLoading}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              sendMessage();
            }
          }}
        />

        <button
          onClick={sendMessage}
          disabled={loading || historyLoading || !input.trim()}
        >
          <Send size={18} />
          Send
        </button>
      </div>

    </div>
  );
}

export default Chat;
