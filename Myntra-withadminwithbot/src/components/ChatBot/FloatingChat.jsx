import React, { useState } from "react";
import ChatWindow from "./ChatWindow";
import "./chat.css";

const FloatingChat = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {isOpen && <ChatWindow onClose={() => setIsOpen(false)} />}

      <div className="floating-chat-button" onClick={() => setIsOpen(!isOpen)}>
        💬
      </div>
    </>
  );
};

export default FloatingChat;