import React, { useState, useEffect, useRef } from 'react';
import './ChatRoom.css';

function ChatRoom({ room, username, socket, onLeaveRoom }) {
  const [messages, setMessages] = useState([]);
  const [messageInput, setMessageInput] = useState('');
  const [usersCount, setUsersCount] = useState(0);
  const [typingUsers, setTypingUsers] = useState([]);
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const [isTyping, setIsTyping] = useState(false);

  // Auto-scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Socket event listeners
  useEffect(() => {
    if (!socket) return;

    // Receive message history
    socket.on('message_history', (history) => {
      setMessages(history);
    });

    // Receive new message
    socket.on('receive_message', (message) => {
      setMessages((prevMessages) => [...prevMessages, message]);
    });

    // User joined
    socket.on('user_joined', (data) => {
      const systemMessage = {
        _id: Date.now(),
        username: 'System',
        content: data.message,
        timestamp: data.timestamp,
        isSystem: true,
      };
      setMessages((prevMessages) => [...prevMessages, systemMessage]);
    });

    // User left
    socket.on('user_left', (data) => {
      const systemMessage = {
        _id: Date.now(),
        username: 'System',
        content: data.message,
        timestamp: data.timestamp,
        isSystem: true,
      };
      setMessages((prevMessages) => [...prevMessages, systemMessage]);
    });

    // Users count update
    socket.on('users_count', (data) => {
      setUsersCount(data.count);
    });

    // User typing
    socket.on('user_typing', (data) => {
      setTypingUsers((prevUsers) => {
        if (!prevUsers.includes(data.username)) {
          return [...prevUsers, data.username];
        }
        return prevUsers;
      });
    });

    // User stop typing
    socket.on('user_stop_typing', (data) => {
      setTypingUsers((prevUsers) =>
        prevUsers.filter((user) => user !== data.username)
      );
    });

    return () => {
      socket.off('message_history');
      socket.off('receive_message');
      socket.off('user_joined');
      socket.off('user_left');
      socket.off('users_count');
      socket.off('user_typing');
      socket.off('user_stop_typing');
    };
  }, [socket]);

  const handleSendMessage = () => {
    if (messageInput.trim() && socket) {
      socket.emit('send_message', {
        roomId: room._id,
        message: messageInput.trim(),
        username,
      });
      setMessageInput('');
      setIsTyping(false);

      // Stop typing indicator
      socket.emit('stop_typing', {
        roomId: room._id,
        username,
      });
    }
  };

  const handleMessageInputChange = (e) => {
    setMessageInput(e.target.value);

    if (!isTyping && socket) {
      setIsTyping(true);
      socket.emit('typing', {
        roomId: room._id,
        username,
      });
    }

    // Clear previous timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Set new timeout
    typingTimeoutRef.current = setTimeout(() => {
      if (socket) {
        socket.emit('stop_typing', {
          roomId: room._id,
          username,
        });
      }
      setIsTyping(false);
    }, 3000);
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="chat-room">
      <header className="chat-header">
        <div className="header-info">
          <h2>{room.name}</h2>
          <p className="room-description">{room.description}</p>
        </div>
        <div className="header-stats">
          <span className="users-count">
            👥 {usersCount} {usersCount === 1 ? 'user' : 'users'}
          </span>
          <button className="leave-btn" onClick={onLeaveRoom}>
            Leave
          </button>
        </div>
      </header>

      <div className="messages-container">
        <div className="messages">
          {messages.length === 0 ? (
            <div className="no-messages">
              <p>👋 Welcome to {room.name}!</p>
              <p className="hint">Start the conversation...</p>
            </div>
          ) : (
            messages.map((message) => (
              <div
                key={message._id}
                className={`message ${
                  message.isSystem ? 'system-message' : 'user-message'
                } ${message.username === username ? 'own-message' : ''}`}
              >
                {!message.isSystem && (
                  <img
                    src={message.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${message.username}`}
                    alt={message.username}
                    className="avatar"
                  />
                )}
                <div className="message-content">
                  {!message.isSystem && (
                    <div className="message-header">
                      <span className="username">
                        {message.username}
                        {message.username === username && ' (You)'}
                      </span>
                      <span className="timestamp">{formatTime(message.timestamp)}</span>
                    </div>
                  )}
                  <p className={message.isSystem ? 'system-text' : 'text'}>
                    {message.content}
                  </p>
                </div>
              </div>
            ))
          )}

          {typingUsers.length > 0 && (
            <div className="typing-indicator">
              <div className="typing-text">
                {typingUsers.length === 1
                  ? `${typingUsers[0]} is typing`
                  : `${typingUsers.join(', ')} are typing`}
              </div>
              <div className="typing-dots">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      <div className="input-area">
        <div className="input-container">
          <input
            type="text"
            placeholder="Type a message..."
            value={messageInput}
            onChange={handleMessageInputChange}
            onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
            className="message-input"
          />
          <button onClick={handleSendMessage} className="send-btn">
            Send
          </button>
        </div>
      </div>
    </div>
  );
}

export default ChatRoom;
