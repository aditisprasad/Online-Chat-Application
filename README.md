# 💬 Online Chat Application

A real-time online chat application built with WebSocket technology, allowing users to join chat rooms, send messages in real-time, and view message history.

## 🌟 Features

- **Real-time Communication**: Powered by Socket.io for instant message delivery
- **Multiple Chat Rooms**: Users can create and join different chat rooms
- **Message History**: All messages are persisted in MongoDB database
- **Typing Indicators**: See when other users are typing
- **User Presence**: View the number of active users in each room
- **User Avatars**: Auto-generated avatars for each user
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **Connection Status**: Real-time connection indicator
- **System Messages**: Notifications when users join or leave rooms

## 📋 Requirements

- Node.js (v14 or higher)
- MongoDB (local or cloud)
- npm or yarn

## 🚀 Installation & Setup

### 1. Install Dependencies

```bash
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 2. Configure Environment Variables

Create `.env` file in the `server` directory:

```env
PORT=5000
CLIENT_URL=http://localhost:3000
MONGO_URI=mongodb://localhost:27017/chatapp
NODE_ENV=development
```

### 3. Start MongoDB

Make sure MongoDB is running locally or update `MONGO_URI` with your MongoDB connection string.

```bash
# For local MongoDB
mongod

# OR using Docker
docker-compose up -d
```

### 4. Run the Application

From separate terminals:

```bash
# Terminal 1 - Start backend server
cd server
npm start

# Terminal 2 - Start frontend client
cd client
npm start
```

The application will be available at:
- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:5000

## 📁 Project Structure

```
Online_chatapp/
├── server/                  # Backend (Node.js + Express)
│   ├── src/
│   │   ├── server.js       # Main server file with Socket.io setup
│   │   ├── models/
│   │   │   ├── Message.js  # Message schema
│   │   │   └── Room.js     # Room schema
│   │   └── routes/
│   │       ├── messages.js # Message API endpoints
│   │       └── rooms.js    # Room API endpoints
│   └── package.json
│
├── client/                  # Frontend (React)
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── App.js          # Main React component
│   │   ├── App.css
│   │   ├── index.js
│   │   └── components/
│   │       ├── RoomList.js    # Display available rooms
│   │       ├── ChatRoom.js    # Main chat interface
│   │       ├── CreateRoom.js  # Create new room
│   │       └── CSS files
│   └── package.json
│
├── package.json             # Root package configuration
├── .gitignore              
├── docker-compose.yml      # MongoDB Docker setup
├── API_DOCS.md             # API documentation
└── DEPLOYMENT.md           # Deployment guide
```

## 🔌 WebSocket Events

### Client → Server Events

- **join_room**: User joins a chat room
- **send_message**: User sends a message
- **typing**: User starts typing
- **stop_typing**: User stops typing
- **leave_room**: User leaves a room

### Server → Client Events

- **message_history**: Send previous messages to joined user
- **receive_message**: Broadcast new message to room
- **user_joined**: Notify users when someone joins
- **user_left**: Notify users when someone leaves
- **users_count**: Update active users count
- **user_typing**: Show typing indicator
- **user_stop_typing**: Hide typing indicator

## 📝 API Endpoints

### Messages
- `GET /api/messages/:roomId` - Get messages for a room (with pagination)
- `DELETE /api/messages/:messageId` - Delete a message

### Rooms
- `GET /api/rooms` - Get all rooms
- `GET /api/rooms/:roomId` - Get specific room
- `POST /api/rooms` - Create new room
- `PUT /api/rooms/:roomId` - Update room
- `DELETE /api/rooms/:roomId` - Delete room

## 🗄️ Database Schema

### Message (Collection)
```javascript
{
  _id: ObjectId,
  roomId: String,
  username: String,
  content: String,
  createdAt: Date
}
```

### Room (Collection)
```javascript
{
  _id: String,
  name: String,
  description: String,
  createdBy: String,
  createdAt: Date
}
```

## 🎨 UI Components

### LoginScreen
- Username input
- Connection status indicator

### RoomsList
- Display available chat rooms
- Create new room button
- Join room functionality

### ChatRoom
- Message display with avatars
- Input field for new messages
- Typing indicators
- User count display
- Leave room button
- Auto-scroll to latest message

### CreateRoom Modal
- Room name input
- Room description input
- Character count limits
- Form validation

## 🚀 Technology Stack

**Backend:**
- Node.js
- Express.js
- Socket.io (WebSocket)
- MongoDB
- Mongoose

**Frontend:**
- React 18
- Socket.io-client
- CSS3 (with animations)
- Axios

## 🔒 Security Considerations

- Implement user authentication (JWT tokens recommended)
- Add input validation and sanitization
- Rate limiting for message sending
- CORS configuration
- SQL injection protection (using MongoDB)

## 📱 Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile browsers

## 🐛 Troubleshooting

### Connection Issues
- Ensure MongoDB is running
- Check if ports 5000 and 3000 are available
- Verify MONGO_URI in .env file
- Check browser console for errors

### Messages Not Appearing
- Check browser console for errors
- Verify Socket.io connection
- Check MongoDB connection

### Styling Issues
- Clear browser cache
- Restart development server

## 📚 Future Enhancements

- User authentication and authorization
- Private messaging between users
- Message reactions/emojis
- File sharing
- Video/audio call integration
- Message search functionality
- User profiles and settings
- Mobile app (React Native)
- Message forwarding
- Message pinning

## 📄 License

This project is open source and available under the MIT License.

## 👥 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📞 Support

For issues or questions, please open an issue in the repository.

---

**Enjoy chatting! 💬**
