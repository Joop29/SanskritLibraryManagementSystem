import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './RegisteredUsers.css';

const RegisteredUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await axios.get('/api/admin/users');
        if (response.data && Array.isArray(response.data)) {
          console.log('Fetched users:', response.data);
          const filteredUsers = response.data.filter((user) => user.role === 'user');
          setUsers(filteredUsers);
        } else {
          throw new Error('Unexpected response format');
        }
        setLoading(false);
      } catch (err) {
        console.error('Error fetching users:', err.message);
        setError('Failed to load users. Please try again later.');
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  const handleToggleAccountStatus = async (userId, isDisabled) => {
    const confirmation = window.confirm(
      `Are you sure you want to ${isDisabled ? 'enable' : 'disable'} this account?`
    );
    if (!confirmation) return;

    try {
      const response = await axios.put(`/api/admin/toggle-account/${userId}`);
      if (response.status === 200) {
        console.log('Updated user:', response.data.user); // Debug log

        setUsers((prevUsers) =>
          prevUsers.map((user) =>
            user._id === userId ? { ...user, disabled: !isDisabled } : user
          )
        );
        alert(`Account successfully ${isDisabled ? 'enabled' : 'disabled'}.`);
      }
    } catch (err) {
      console.error('Error toggling account status:', err);
      alert('Failed to toggle account status. Please try again later.');
    }
  };


  if (loading) return <div className="loading">Loading...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="registered-users-container">
      <h2>Registered Users</h2>
      {users.length > 0 ? (
        <table className="users-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Verified</th>
              <th>Registered On</th>
              <th>Last Logged In</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user._id}>
                <td>{user.name}</td>
                <td>
                  <a href={`mailto:${user.email}`} target="_blank" rel="noopener noreferrer">
                    {user.email}
                  </a>
                </td>
                <td>{user.verified ? 'Yes' : 'No'}</td>
                <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                <td>
                  {user.lastLoggedIn
                    ? new Date(user.lastLoggedIn).toLocaleString('en-US', {
                      hour: 'numeric',
                      minute: 'numeric',
                      month: 'numeric',
                      day: 'numeric',
                      year: 'numeric',
                    })
                    : 'Never'}
                </td>
                <td>
                  <button
                    className="toggle-account-status"
                    onClick={() => handleToggleAccountStatus(user._id, user.disabled)}
                  >
                    {user.disabled ? 'Enable Account' : 'Disable Account'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p>No registered users found.</p>
      )}
    </div>
  );
};

export default RegisteredUsers;
