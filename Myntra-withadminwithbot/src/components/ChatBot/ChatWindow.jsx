import React, { useState, useEffect, useRef } from "react";
import { v4 as uuidv4 } from "uuid";
import ChatMessage from "./ChatMessage";
import "./chat.css";
import { sendMessageToAI, getChatHistory } from "./chatService";

const ChatWindow = ({ onClose }) => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(true);
  
  // NEW: Image states
  const [selectedImage, setSelectedImage] = useState(null); // base64 string
  const [imageName, setImageName] = useState(""); // file name to display
  
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null); // NEW: ref for hidden file input

  // Session ID - same as before
  const [sessionId] = useState(() => {
    let sid = localStorage.getItem("chatSessionId");
    if (!sid) {
      sid = uuidv4();
      localStorage.setItem("chatSessionId", sid);
    }
    return sid;
  });

  // Load history only once
  useEffect(() => {
    const loadHistory = async () => {
      if (messages.length > 0) {
        setLoadingHistory(false);
        return;
      }

      if (!sessionId) {
        setLoadingHistory(false);
        return;
      }

      try {
        const data = await getChatHistory(sessionId);

        if (data?.messages?.length > 0) {
          setMessages(data.messages);
        }
      } catch (err) {
        console.error("Failed to load chat history:", err);
      } finally {
        setLoadingHistory(false);
      }
    };

    loadHistory();
  }, [sessionId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // NEW: Handle image button click - opens file picker
  const handleImageButtonClick = () => {
    fileInputRef.current?.click();
  };

  // NEW: Convert image to base64
  const convertToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = (error) => reject(error);
    });
  };

  // NEW: Handle file selection
  const handleFileSelect = async (event) => {
    const file = event.target.files[0];
    
    if (!file) return;

    // Validate file type
    const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      alert('Please select a valid image file (JPEG, PNG, GIF, or WebP)');
      return;
    }

    // Validate file size (e.g., max 5MB)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      alert('Image size should be less than 5MB');
      return;
    }

    try {
      const base64String = await convertToBase64(file);
      setSelectedImage(base64String);
      setImageName(file.name);
    } catch (error) {
      console.error('Error converting image:', error);
      alert('Failed to process image. Please try again.');
    }

    // Reset file input so same file can be selected again
    event.target.value = '';
  };

  // NEW: Remove selected image
  const handleRemoveImage = () => {
    setSelectedImage(null);
    setImageName("");
  };

  // UPDATED: handleSend to include image
  const handleSend = async () => {
    if (!input.trim() && !selectedImage) return;

    const userMessage = input.trim();
    
    // Create display message for user (show image name if attached)
    let displayContent = userMessage;
    if (selectedImage && imageName) {
      displayContent = userMessage 
        ? `${userMessage}\n📎 ${imageName}` 
        : `📎 ${imageName}`;
    }

    setInput("");
    const imageToSend = selectedImage; // Store before clearing
    const imageNameToStore = imageName;
    
    // Clear image after storing
    setSelectedImage(null);
    setImageName("");

    setMessages((prev) => [
      ...prev, 
      { 
        role: "user", 
        content: displayContent,
        // Optional: store image info for history display
        hasImage: !!imageToSend,
        imageFileName: imageNameToStore
      }
    ]);
    setLoading(true);

    try {
      // UPDATED: Pass image to service
      const data = await sendMessageToAI(userMessage, sessionId, imageToSend);

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.response || "No response from AI" },
      ]);
    } catch (err) {
      console.error("Chat error:", err);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Sorry, something went wrong. Please try again." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="chat-window">
      <div className="chat-header">
        <span>Myntra Assistant</span>
        <button onClick={onClose}>×</button>
      </div>

      <div className="chat-body">
        {loadingHistory ? (
          <div className="history-loading">
            <div className="loading-dots">Loading previous messages</div>
          </div>
        ) : messages.length === 0 ? (
          <div className="empty-chat-message">
            Ask me anything about products, cart, orders...
            <br />
            <span className="hint-text">💡 You can also upload an image to find similar products!</span>
          </div>
        ) : (
          messages.map((msg, index) => (
            <ChatMessage key={index} message={msg.content} role={msg.role} />
          ))
        )}

        {loading && (
          <div className="chat-message assistant">
            <div className="chat-bubble">Typing...</div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* NEW: Image Preview Section */}
      {selectedImage && (
        <div className="image-preview-container">
          <div className="image-preview">
            <img src={selectedImage} alt="Preview" className="preview-thumbnail" />
            <span className="image-name">{imageName}</span>
            <button 
              className="remove-image-btn" 
              onClick={handleRemoveImage}
              title="Remove image"
            >
              ×
            </button>
          </div>
        </div>
      )}

      <div className="chat-input">
        {/* NEW: Hidden file input */}
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileSelect}
          accept="image/jpeg,image/png,image/gif,image/webp"
          style={{ display: 'none' }}
        />
        
        {/* NEW: Image upload button */}
        <button 
          className="image-upload-btn"
          onClick={handleImageButtonClick}
          disabled={loading || loadingHistory}
          title="Upload image"
        >
          📷
        </button>

        <input
          type="text"
          placeholder={selectedImage ? "Add a message or send image..." : "Ask about products, orders, cart..."}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
          disabled={loadingHistory}
        />
        <button 
          onClick={handleSend} 
          disabled={loading || loadingHistory || (!input.trim() && !selectedImage)}
        >
          Send
        </button>
      </div>
    </div>
  );
};

export default ChatWindow;