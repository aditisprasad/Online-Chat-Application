import React, { useState } from 'react';
import './CreateRoom.css';

function CreateRoom({ onClose, onCreate }) {
  const [roomName, setRoomName] = useState('');
  const [roomDescription, setRoomDescription] = useState('');
  const [error, setError] = useState('');

  const generateRoomId = () => {
    return `room_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  };

  const handleCreate = () => {
    setError('');

    if (!roomName.trim()) {
      setError('Please enter a room name');
      return;
    }

    if (roomName.length > 50) {
      setError('Room name must be less than 50 characters');
      return;
    }

    if (roomDescription.length > 200) {
      setError('Room description must be less than 200 characters');
      return;
    }

    const newRoom = {
      roomId: generateRoomId(),
      name: roomName.trim(),
      description: roomDescription.trim(),
    };

    onCreate(newRoom);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Create New Room</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        <div className="modal-body">
          <div className="form-group">
            <label htmlFor="roomName">Room Name</label>
            <input
              id="roomName"
              type="text"
              placeholder="Enter room name"
              value={roomName}
              onChange={(e) => setRoomName(e.target.value)}
              maxLength="50"
            />
            <span className="char-count">{roomName.length}/50</span>
          </div>

          <div className="form-group">
            <label htmlFor="roomDescription">Description (Optional)</label>
            <textarea
              id="roomDescription"
              placeholder="Enter room description"
              value={roomDescription}
              onChange={(e) => setRoomDescription(e.target.value)}
              maxLength="200"
              rows="4"
            />
            <span className="char-count">{roomDescription.length}/200</span>
          </div>

          {error && <div className="error-message">{error}</div>}
        </div>

        <div className="modal-footer">
          <button className="cancel-btn" onClick={onClose}>
            Cancel
          </button>
          <button className="create-btn" onClick={handleCreate}>
            Create Room
          </button>
        </div>
      </div>
    </div>
  );
}

export default CreateRoom;
