const express = require('express');
const http = require('http');
const socketIO = require('socket.io');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = socketIO(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    methods: ['GET', 'POST'],
  },
});

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/chatapp';
    await mongoose.connect(mongoURI);
    console.log('MongoDB connected');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};

connectDB();

// Import routes and models
const messageRoutes = require('./routes/messages');
const roomRoutes = require('./routes/rooms');
const Message = require('./models/Message');
const Room = require('./models/Room');

// Routes
app.use('/api/messages', messageRoutes);
app.use('/api/rooms', roomRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'Server is running' });
});

// Socket.io connection
const connectedUsers = new Map();

io.on('connection', (socket) => {
  console.log(`User connected: ${socket.id}`);

  // User joins a room
  socket.on('join_room', async (data) => {
    const { roomId, username } = data;
    socket.join(roomId);

    // Store user info
    connectedUsers.set(socket.id, { username, roomId });

    // Broadcast user joined
    io.to(roomId).emit('user_joined', {
      username,
      message: `${username} joined the room`,
      timestamp: new Date(),
    });

    // Send message history to the user
    try {
      const messages = await Message.find({ roomId })
        .sort({ createdAt: 1 })
        .limit(50);
      socket.emit('message_history', messages);
    } catch (error) {
      console.error('Error fetching message history:', error);
    }

    // Get room info
    try {
      const room = await Room.findById(roomId);
      io.to(roomId).emit('users_count', {
        count: io.sockets.adapter.rooms.get(roomId)?.size || 0,
        room: room?.name || roomId,
      });
    } catch (error) {
      console.error('Error fetching room info:', error);
    }
  });

  // Send message
  socket.on('send_message', async (data) => {
    const { roomId, message, username } = data;
    const userInfo = connectedUsers.get(socket.id) || { username: 'Anonymous' };

    try {
      // Save message to database
      const newMessage = new Message({
        roomId,
        username: userInfo.username || username,
        content: message,
        createdAt: new Date(),
      });

      await newMessage.save();

      // Broadcast message to room
      io.to(roomId).emit('receive_message', {
        _id: newMessage._id,
        username: userInfo.username || username,
        content: message,
        timestamp: newMessage.createdAt,
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${userInfo.username || username}`,
      });

      console.log(`Message from ${userInfo.username} in ${roomId}: ${message}`);
    } catch (error) {
      console.error('Error saving message:', error);
      socket.emit('error', { message: 'Failed to send message' });
    }
  });

  // Typing indicator
  socket.on('typing', (data) => {
    const { roomId, username } = data;
    socket.to(roomId).emit('user_typing', { username });
  });

  // Stop typing
  socket.on('stop_typing', (data) => {
    const { roomId, username } = data;
    socket.to(roomId).emit('user_stop_typing', { username });
  });

  // User leaves room
  socket.on('leave_room', (data) => {
    const { roomId } = data;
    const userInfo = connectedUsers.get(socket.id);
    socket.leave(roomId);

    if (userInfo) {
      io.to(roomId).emit('user_left', {
        username: userInfo.username,
        message: `${userInfo.username} left the room`,
        timestamp: new Date(),
      });

      io.to(roomId).emit('users_count', {
        count: io.sockets.adapter.rooms.get(roomId)?.size || 0,
      });
    }
  });

  // Disconnect
  socket.on('disconnect', () => {
    const userInfo = connectedUsers.get(socket.id);
    if (userInfo) {
      io.to(userInfo.roomId).emit('user_left', {
        username: userInfo.username,
        message: `${userInfo.username} left the room`,
        timestamp: new Date(),
      });

      io.to(userInfo.roomId).emit('users_count', {
        count: io.sockets.adapter.rooms.get(userInfo.roomId)?.size || 0,
      });
    }

    connectedUsers.delete(socket.id);
    console.log(`User disconnected: ${socket.id}`);
  });

  // Error handling
  socket.on('error', (error) => {
    console.error('Socket error:', error);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
