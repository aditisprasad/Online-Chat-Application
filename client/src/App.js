import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import './App.css';
import RoomList from './components/RoomList';
import ChatRoom from './components/ChatRoom';
import CreateRoom from './components/CreateRoom';

function App() {
  const [socket, setSocket] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [username, setUsername] = useState('');
  const [usernameInput, setUsernameInput] = useState('');
  const [showCreateRoom, setShowCreateRoom] = useState(false);
  const [isConnected, setIsConnected] = useState(false);

  // Initialize socket connection
  useEffect(() => {
    const newSocket = io(process.env.REACT_APP_SERVER_URL || 'http://localhost:5000', {
      reconnectionDelay: 1000,
      reconnection: true,
      reconnectionAttempts: 10,
      transports: ['websocket'],
    });

    newSocket.on('connect', () => {
      console.log('Connected to server');
      setIsConnected(true);
    });

    newSocket.on('disconnect', () => {
      console.log('Disconnected from server');
      setIsConnected(false);
    });

    newSocket.on('error', (error) => {
      console.error('Socket error:', error);
    });

    setSocket(newSocket);

    return () => {
      newSocket.close();
    };
  }, []);

  // Fetch rooms
  useEffect(() => {
    const fetchRooms = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/rooms');
        const data = await response.json();
        setRooms(data);
      } catch (error) {
        console.error('Error fetching rooms:', error);
      }
    };

    fetchRooms();
  }, []);

  const handleSetUsername = () => {
    if (usernameInput.trim()) {
      setUsername(usernameInput.trim());
      setUsernameInput('');
    }
  };

  const handleJoinRoom = (room) => {
    if (!username) {
      alert('Please enter your username first');
      return;
    }
    setSelectedRoom(room);
    if (socket) {
      socket.emit('join_room', {
        roomId: room._id,
        username,
      });
    }
  };

  const handleLeaveRoom = () => {
    if (selectedRoom && socket) {
      socket.emit('leave_room', {
        roomId: selectedRoom._id,
      });
    }
    setSelectedRoom(null);
  };

  const handleCreateRoom = (roomData) => {
    const newRoom = {
      _id: roomData.roomId,
      name: roomData.name,
      description: roomData.description,
      createdBy: username,
      createdAt: new Date(),
    };

    setRooms([...rooms, newRoom]);
    setShowCreateRoom(false);

    // Create room in backend
    fetch('http://localhost:5000/api/rooms', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(newRoom),
    }).catch((error) => {
      console.error('Error creating room:', error);
    });
  };

  if (!username) {
    return (
      <div className="app">
        <div className="login-container">
          <div className="login-card">
            <h1>💬 Online Chat App</h1>
            <p className="subtitle">Real-time communication with WebSocket</p>
            
            <div className="login-form">
              <input
                type="text"
                placeholder="Enter your username"
                value={usernameInput}
                onChange={(e) => setUsernameInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSetUsername()}
                maxLength="20"
              />
              <button onClick={handleSetUsername} className="primary-btn">
                Enter Chat
              </button>
            </div>

            <div className="connection-status">
              <span className={`status-dot ${isConnected ? 'connected' : 'disconnected'}`}></span>
              <span>{isConnected ? 'Connected' : 'Connecting...'}</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!selectedRoom) {
    return (
      <div className="app">
        <div className="rooms-view">
          <header className="header">
            <div className="header-left">
              <h1>💬 Online Chat</h1>
              <p className="username">Welcome, {username}</p>
            </div>
            <div className="header-right">
              <div className={`connection-indicator ${isConnected ? 'online' : 'offline'}`}>
                <span className="dot"></span>
                {isConnected ? 'Online' : 'Offline'}
              </div>
            </div>
          </header>

          <div className="rooms-container">
            <div className="rooms-header">
              <h2>Available Rooms</h2>
              <button 
                className="create-btn"
                onClick={() => setShowCreateRoom(true)}
              >
                + New Room
              </button>
            </div>

            {showCreateRoom && (
              <CreateRoom 
                onClose={() => setShowCreateRoom(false)}
                onCreate={handleCreateRoom}
              />
            )}

            <RoomList 
              rooms={rooms}
              onJoinRoom={handleJoinRoom}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <ChatRoom 
        room={selectedRoom}
        username={username}
        socket={socket}
        onLeaveRoom={handleLeaveRoom}
      />
    </div>
  );
}

export default App;
