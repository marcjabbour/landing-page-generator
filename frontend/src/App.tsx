import React, { useState, useEffect } from 'react';
import './App.css';
import { userApi, User, healthCheck } from './services/api';
import UserList from './components/UserList';
import UserForm from './components/UserForm';

function App() {
  const [users, setUsers] = useState<User[]>([]);
  const [isServerConnected, setIsServerConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  useEffect(() => {
    checkServerConnection();
    fetchUsers();
  }, []);

  const checkServerConnection = async () => {
    try {
      await healthCheck();
      setIsServerConnected(true);
    } catch (error) {
      setIsServerConnected(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await userApi.getUsers();
      if (response.success && response.data) {
        setUsers(response.data);
      }
    } catch (error) {
      console.error('Failed to fetch users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = async (userData: { name: string; email: string }) => {
    try {
      const response = await userApi.createUser(userData);
      if (response.success && response.data) {
        setUsers([response.data, ...users]);
      }
    } catch (error) {
      console.error('Failed to create user:', error);
    }
  };

  const handleUpdateUser = async (id: string, userData: { name: string; email: string }) => {
    try {
      const response = await userApi.updateUser(id, userData);
      if (response.success && response.data) {
        setUsers(users.map(user => user._id === id ? response.data! : user));
        setEditingUser(null);
      }
    } catch (error) {
      console.error('Failed to update user:', error);
    }
  };

  const handleDeleteUser = async (id: string) => {
    try {
      const response = await userApi.deleteUser(id);
      if (response.success) {
        setUsers(users.filter(user => user._id !== id));
      }
    } catch (error) {
      console.error('Failed to delete user:', error);
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>Fullstack App</h1>
        <div className="connection-status">
          Server Status:
          <span className={isServerConnected ? 'connected' : 'disconnected'}>
            {isServerConnected ? ' Connected' : ' Disconnected'}
          </span>
        </div>
      </header>

      <main className="App-main">
        <div className="container">
          <h2>User Management</h2>

          <UserForm
            onSubmit={editingUser ?
              (data) => handleUpdateUser(editingUser._id, data) :
              handleCreateUser
            }
            initialData={editingUser ? { name: editingUser.name, email: editingUser.email } : undefined}
            isEditing={!!editingUser}
            onCancel={() => setEditingUser(null)}
          />

          {loading ? (
            <p>Loading users...</p>
          ) : (
            <UserList
              users={users}
              onEdit={setEditingUser}
              onDelete={handleDeleteUser}
            />
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
