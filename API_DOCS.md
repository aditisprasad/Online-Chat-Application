# API Documentation

## Base URL
```
http://localhost:5000/api
```

## Health Check

### Get Server Status
```
GET /health
```

**Response:**
```json
{
  "status": "Server is running"
}
```

---

## Rooms API

### Get All Rooms
```
GET /api/rooms
```

**Response:**
```json
[
  {
    "_id": "room_1234567890_abc123",
    "name": "General",
    "description": "General chat room",
    "createdBy": "admin",
    "createdAt": "2024-03-18T10:30:00Z"
  },
  {
    "_id": "room_1234567890_def456",
    "name": "Tech Discussion",
    "description": "Tech and programming discussion",
    "createdBy": "user2",
    "createdAt": "2024-03-18T10:45:00Z"
  }
]
```

### Get Specific Room
```
GET /api/rooms/:roomId
```

**Parameters:**
- `roomId` (path, required): Room ID

**Response:**
```json
{
  "_id": "room_1234567890_abc123",
  "name": "General",
  "description": "General chat room",
  "createdBy": "admin",
  "createdAt": "2024-03-18T10:30:00Z"
}
```

**Error Response (404):**
```json
{
  "error": "Room not found"
}
```

### Create Room
```
POST /api/rooms
```

**Request Body:**
```json
{
  "name": "New Room",
  "description": "Room description",
  "roomId": "room_1234567890_xyz789",
  "createdBy": "username"
}
```

**Response (201):**
```json
{
  "_id": "room_1234567890_xyz789",
  "name": "New Room",
  "description": "Room description",
  "createdBy": "username",
  "createdAt": "2024-03-18T11:00:00Z"
}
```

**Error Response (400):**
```json
{
  "error": "Name and roomId are required"
}
```

### Update Room
```
PUT /api/rooms/:roomId
```

**Parameters:**
- `roomId` (path, required): Room ID

**Request Body:**
```json
{
  "name": "Updated Name",
  "description": "Updated description"
}
```

**Response:**
```json
{
  "_id": "room_1234567890_xyz789",
  "name": "Updated Name",
  "description": "Updated description",
  "createdBy": "username",
  "createdAt": "2024-03-18T11:00:00Z"
}
```

### Delete Room
```
DELETE /api/rooms/:roomId
```

**Parameters:**
- `roomId` (path, required): Room ID

**Response:**
```json
{
  "success": true,
  "message": "Room deleted"
}
```

---

## Messages API

### Get Messages for Room
```
GET /api/messages/:roomId
```

**Parameters:**
- `roomId` (path, required): Room ID
- `page` (query, optional): Page number (default: 1)
- `limit` (query, optional): Messages per page (default: 50)

**Response:**
```json
{
  "messages": [
    {
      "_id": "msg_1",
      "roomId": "room_1234567890_abc123",
      "username": "user1",
      "content": "Hello everyone!",
      "createdAt": "2024-03-18T10:35:00Z"
    },
    {
      "_id": "msg_2",
      "roomId": "room_1234567890_abc123",
      "username": "user2",
      "content": "Hi there!",
      "createdAt": "2024-03-18T10:36:00Z"
    }
  ],
  "total": 150,
  "page": 1,
  "pages": 3
}
```

### Delete Message
```
DELETE /api/messages/:messageId
```

**Parameters:**
- `messageId` (path, required): Message ID

**Response:**
```json
{
  "success": true,
  "message": "Message deleted"
}
```

**Error Response (404):**
```json
{
  "error": "Message not found"
}
```

---

## WebSocket Events

### Client → Server

#### Join Room
```javascript
socket.emit('join_room', {
  roomId: 'room_1234567890_abc123',
  username: 'john_doe'
});
```

#### Send Message
```javascript
socket.emit('send_message', {
  roomId: 'room_1234567890_abc123',
  message: 'Hello everyone!',
  username: 'john_doe'
});
```

#### Typing
```javascript
socket.emit('typing', {
  roomId: 'room_1234567890_abc123',
  username: 'john_doe'
});
```

#### Stop Typing
```javascript
socket.emit('stop_typing', {
  roomId: 'room_1234567890_abc123',
  username: 'john_doe'
});
```

#### Leave Room
```javascript
socket.emit('leave_room', {
  roomId: 'room_1234567890_abc123'
});
```

### Server → Client

#### Message History
```javascript
socket.on('message_history', (messages) => {
  // messages is an array of message objects
  console.log(messages);
});
```

**Data Structure:**
```javascript
[
  {
    _id: 'msg_1',
    roomId: 'room_1234567890_abc123',
    username: 'user1',
    content: 'Hello!',
    createdAt: '2024-03-18T10:35:00Z'
  }
]
```

#### Receive Message
```javascript
socket.on('receive_message', (message) => {
  console.log(`${message.username}: ${message.content}`);
});
```

**Data Structure:**
```javascript
{
  _id: 'msg_1',
  username: 'john_doe',
  content: 'Hello everyone!',
  timestamp: '2024-03-18T10:35:00Z',
  avatar: 'https://api.dicebear.com/...'
}
```

#### User Joined
```javascript
socket.on('user_joined', (data) => {
  console.log(data.message); // "john_doe joined the room"
});
```

#### User Left
```javascript
socket.on('user_left', (data) => {
  console.log(data.message); // "john_doe left the room"
});
```

#### Users Count
```javascript
socket.on('users_count', (data) => {
  console.log(`${data.count} users in room`);
});
```

#### User Typing
```javascript
socket.on('user_typing', (data) => {
  console.log(`${data.username} is typing...`);
});
```

#### User Stop Typing
```javascript
socket.on('user_stop_typing', (data) => {
  console.log(`${data.username} stopped typing`);
});
```

---

## Error Handling

### Common HTTP Status Codes

- `200`: Success
- `201`: Created
- `400`: Bad Request
- `404`: Not Found
- `500`: Server Error

### Error Response Format
```json
{
  "error": "Error message description"
}
```

---

## Rate Limiting (Future)

Current API does not have rate limiting. It's recommended to implement rate limiting in production for security.

---

## Authentication (Future)

Current API is open. It's recommended to implement JWT authentication in production.

---

## CORS Configuration

The server is configured to accept requests from:
- `http://localhost:3000` (development)
- Configurable via `CLIENT_URL` environment variable

---

## Examples

### Using cURL

Get all rooms:
```bash
curl http://localhost:5000/api/rooms
```

Create a room:
```bash
curl -X POST http://localhost:5000/api/rooms \
  -H "Content-Type: application/json" \
  -d '{
    "name": "New Room",
    "description": "Room description",
    "roomId": "room_unique_id",
    "createdBy": "admin"
  }'
```

### Using JavaScript/Fetch

```javascript
// Get all rooms
fetch('http://localhost:5000/api/rooms')
  .then(res => res.json())
  .then(rooms => console.log(rooms));

// Create a room
fetch('http://localhost:5000/api/rooms', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    name: 'New Room',
    description: 'Room description',
    roomId: `room_${Date.now()}`,
    createdBy: 'admin'
  })
})
.then(res => res.json())
.then(room => console.log(room));
```

---

## WebSocket Examples

```javascript
import io from 'socket.io-client';

const socket = io('http://localhost:5000');

// Join a room
socket.emit('join_room', {
  roomId: 'room_123',
  username: 'john_doe'
});

// Listen for Message history
socket.on('message_history', (messages) => {
  console.log('Previous messages:', messages);
});

// Send a message
socket.emit('send_message', {
  roomId: 'room_123',
  message: 'Hello everyone!',
  username: 'john_doe'
});

// Receive new messages
socket.on('receive_message', (message) => {
  console.log(`${message.username} says: ${message.content}`);
});

// Listen for typing
socket.on('user_typing', (data) => {
  console.log(`${data.username} is typing...`);
});

// Leave room
socket.emit('leave_room', {
  roomId: 'room_123'
});
```
