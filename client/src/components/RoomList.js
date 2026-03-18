import React from 'react';
import './RoomList.css';

function RoomList({ rooms, onJoinRoom }) {
  if (rooms.length === 0) {
    return (
      <div className="room-list">
        <div className="no-rooms">
          <p>📭 No chat rooms available</p>
          <p className="hint">Create one to get started!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="room-list">
      {rooms.map((room) => (
        <div key={room._id} className="room-card">
          <div className="room-info">
            <h3>{room.name}</h3>
            <p className="room-description">
              {room.description || 'No description'}
            </p>
            <p className="room-meta">
              Created by {room.createdBy || 'Unknown'}
            </p>
          </div>
          <button 
            className="join-btn"
            onClick={() => onJoinRoom(room)}
          >
            Join Room
          </button>
        </div>
      ))}
    </div>
  );
}

export default RoomList;
