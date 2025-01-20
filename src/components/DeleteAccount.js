import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const DeleteAccount = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const deleteAccount = async () => {
      const searchParams = new URLSearchParams(window.location.search);
      const userId = decodeURIComponent(searchParams.get('userId')).trim();

      console.log('Decoded and trimmed userId:', userId);

      if (!userId) {
        console.error('User ID not found in query parameters.');
        alert('Invalid or missing user ID.');
        navigate('/');
        return;
      }

      try {
        const deleteAccountUrl = `/api/dashboard/delete-account?userId=${userId}`;
        console.log('Request URL:', deleteAccountUrl);

        const response = await fetch(deleteAccountUrl, {
          method: 'GET',
          credentials: 'include', // Include credentials for cookies if needed
        });

        if (response.ok) {
          console.log('Account deleted successfully.');

          // Clear localStorage (remove the user data saved with the key 'user')
          localStorage.removeItem('user');
          console.log('User data removed from localStorage.');

          // Redirect to the home or login page
          navigate('/');
        } else {
          const errorData = await response.json();
          console.error('Failed to delete account:', errorData.error || 'Unknown error');
          alert(errorData.error || 'Failed to delete account. Please try again.');
          navigate('/');
        }
      } catch (error) {
        console.error('Error deleting account:', error);
        alert('An error occurred while processing your request. Please try again.');
        navigate('/');
      }
    };

    deleteAccount();
  }, [navigate]);

  return (
    <div style={{ textAlign: 'center', padding: '50px' }}>
      <h2>Processing account deletion...</h2>
      <p>Please wait while we process your request.</p>
    </div>
  );
};

export default DeleteAccount;
