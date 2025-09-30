import React from 'react';
import { User } from '../services/api';

interface UserListProps {
  users: User[];
  onEdit: (user: User) => void;
  onDelete: (id: string) => void;
}

const UserList: React.FC<UserListProps> = ({ users, onEdit, onDelete }) => {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleDelete = (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to delete ${name}?`)) {
      onDelete(id);
    }
  };

  if (users.length === 0) {
    return (
      <div className="user-list">
        <h3>Users</h3>
        <p>No users found. Create your first user above!</p>
      </div>
    );
  }

  return (
    <div className="user-list">
      <h3>Users ({users.length})</h3>
      <div className="users-grid">
        {users.map((user) => (
          <div key={user._id} className="user-card">
            <div className="user-info">
              <h4>{user.name}</h4>
              <p className="email">{user.email}</p>
              <p className="date">Created: {formatDate(user.createdAt)}</p>
              {user.updatedAt !== user.createdAt && (
                <p className="date">Updated: {formatDate(user.updatedAt)}</p>
              )}
            </div>
            <div className="user-actions">
              <button
                onClick={() => onEdit(user)}
                className="edit-btn"
              >
                Edit
              </button>
              <button
                onClick={() => handleDelete(user._id, user.name)}
                className="delete-btn"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default UserList;