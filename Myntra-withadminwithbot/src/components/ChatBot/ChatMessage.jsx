import React from "react";

const ChatMessage = ({ message, role }) => {
  return (
    <div className={`chat-message ${role}`}>
      <div className="chat-bubble">
        {message}
      </div>
    </div>
  );
};

export default ChatMessage;