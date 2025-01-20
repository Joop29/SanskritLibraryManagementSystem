import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const PersonalInfo = () => {
  const [userInfo, setUserInfo] = useState(null);
  const [profileImage, setProfileImage] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [updatedName, setUpdatedName] = useState('');
  const [updatedEmail, setUpdatedEmail] = useState('');
  const [emailVerificationStatus, setEmailVerificationStatus] = useState(null);
  const navigate = useNavigate();

  // Fetch user data from the backend
  const fetchUserData = async () => {
    const user = JSON.parse(localStorage.getItem('user'));
    const userEmail = user?.email;

    if (!userEmail) {
      console.error('User email not found in local storage.');
      return;
    }

    try {
      const response = await fetch(`/api/users/getUserData?email=${encodeURIComponent(userEmail)}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch user data');
      }

      const data = await response.json();
      setUserInfo(data);
      setProfileImage(data.profileImage || 'https://via.placeholder.com/150');
      setUpdatedName(data.name);
      setUpdatedEmail(data.email);
      setEmailVerificationStatus(data.newEmailVerified);
    } catch (error) {
      console.error('Error fetching user data:', error);
    }
  };

  useEffect(() => {
    fetchUserData();
  }, []);

  // Handle profile image upload
  const handleImageUpload = async (event) => {
    const file = event.target.files[0];
    if (file && userInfo?._id) {
      const formData = new FormData();
      formData.append('image', file);
      formData.append('userId', userInfo._id);

      try {
        const response = await fetch('/api/users/upload-profile-image', {
          method: 'POST',
          body: formData,
        });

        if (response.ok) {
          const data = await response.json();
          setProfileImage(data.imageUrl);
        } else {
          console.error('Failed to upload image');
        }
      } catch (error) {
        console.error('Error uploading image:', error);
      }
    } else {
      console.error('User ID or file is missing');
    }
  };

  // Save updated user data
  const handleSave = async () => {
    if (!userInfo?._id) return;

    const isEmailUpdated = updatedEmail !== userInfo.email;

    try {
      const response = await fetch('/api/users/updateUserData', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: userInfo._id,
          name: updatedName,
          email: updatedEmail,
        }),
      });

      if (response.ok) {
        const result = await response.json();

        if (isEmailUpdated) {
          localStorage.removeItem('user');
          alert('You have been logged out because you updated your email address. Please verify your new email.');
          setUserInfo(null);
          navigate('/');
        } else {
          setUserInfo(result.user);
          localStorage.setItem('user', JSON.stringify(result.user));
          setEmailVerificationStatus(result.user.newEmailVerified);
        }
        setIsEditing(false);
      } else {
        const errorData = await response.json();
        alert(errorData.error || 'Failed to update user data');
      }
    } catch (error) {
      console.error('Error updating user data:', error);
    }
  };

  // Handle account deletion
  const handleDeleteAccount = async () => {
    if (!userInfo?._id) return;

    const confirmDelete = window.confirm('Are you sure you want to delete your account? This action cannot be undone.');

    if (!confirmDelete) return;

    try {
      const response = await fetch(`/api/dashboard/${userInfo._id}/send-delete-account-email`, {
        method: 'POST',
      });

      if (response.ok) {
        alert('Please check your email to confirm account deletion.');
      } else {
        alert('Failed to send confirmation email. Please try again later.');
      }
    } catch (error) {
      console.error('Error sending delete confirmation email:', error);
      alert('An error occurred. Please try again later.');
    }
  };

  // Capitalize the first letter of each word in the name input field
  const handleNameChange = (e) => {
    const name = e.target.value;
    const capitalized = name.replace(/\b\w/g, (char) => char.toUpperCase());
    setUpdatedName(capitalized);
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2 style={styles.headerTitle}>Personal Info</h2>
      </div>

      <div style={styles.profileContainer}>
        <div style={styles.profileImageContainer}>
          <img src={profileImage} alt="Profile" style={styles.profileImage} />
          <div style={styles.uploadIconContainer} onClick={() => document.getElementById('fileInput').click()}>
            <img
              src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTlSo3Z4OHMvQnNXKIPJG69gH7_45bV55lHnA&s"
              alt="Upload"
              style={styles.uploadIcon}
            />
          </div>
          <input
            id="fileInput"
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            style={styles.hiddenFileInput}
          />
        </div>

        <div style={styles.infoContainer}>
          {isEditing ? (
            <>
              <div style={styles.infoRow}>
                <strong style={styles.label}>Name:</strong>
                <input
                  type="text"
                  value={updatedName}
                  onChange={handleNameChange}
                  style={styles.input}
                />
              </div>
              <div style={styles.infoRow}>
                <strong style={styles.label}>Email:</strong>
                <input
                  type="email"
                  value={updatedEmail}
                  onChange={(e) => setUpdatedEmail(e.target.value)}
                  style={styles.input}
                />
              </div>
              <button style={styles.saveButton} onClick={handleSave}>
                Save
              </button>
            </>
          ) : (
            <>
              <div style={styles.infoRow}>
                <strong style={styles.label}>Name:</strong>
                <span style={styles.info}>{userInfo?.name}</span>
              </div>
              <div style={styles.infoRow}>
                <strong style={styles.label}>Email:</strong>
                <span style={styles.info}>{userInfo?.email}</span>
                {emailVerificationStatus === false && (
                  <span style={styles.emailVerificationWarning}>
                    Please verify your new email address
                  </span>
                )}
              </div>
              <div style={styles.buttonsRow}>
                <button style={styles.editButton} onClick={() => setIsEditing(true)}>
                  Edit
                </button>
                <button
                  style={styles.changePasswordButton}
                  onClick={() => navigate('/change-password')}
                >
                  Change Password
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      <div style={styles.deleteButtonContainer}>
        <button style={styles.deleteButton} onClick={handleDeleteAccount}>
          Delete Account
        </button>
      </div>
    </div>
  );
};

const styles = {
  container: {
    width: '100%',
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '20px',
    backgroundColor: '#f5f5f5',
    borderRadius: '10px',
    boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
  },
  header: {
    textAlign: 'center',
    marginBottom: '30px',
    backgroundColor: '#007BFF',
    padding: '20px',
    borderRadius: '10px 10px 0 0',
  },
  headerTitle: {
    color: 'white',
    fontSize: '28px',
  },
  profileContainer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '20px',
    backgroundColor: 'white',
    borderRadius: '0 0 10px 10px',
  },
  profileImageContainer: {
    position: 'relative',
    flex: 1,
    textAlign: 'center',
  },
  profileImage: {
    width: '150px',
    height: '150px',
    borderRadius: '50%',
    objectFit: 'cover',
    border: '4px solid #007BFF',
  },
  uploadIconContainer: {
    position: 'absolute',
    bottom: '5px',
    right: '124px',
    cursor: 'pointer',
    borderRadius: '10%',
    width: '40px',
    height: '40px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadIcon: {
    width: '24px',
    height: '24px',
  },
  hiddenFileInput: {
    display: 'none',
  },
  infoContainer: {
    flex: 2,
    paddingLeft: '40px',
  },
  infoRow: {
    display: 'flex',
    alignItems: 'center',
    marginBottom: '15px',
  },
  buttonsRow: {
    display: 'flex',
    gap: '10px',
  },
  label: {
    width: '120px',
    fontWeight: 'bold',
    fontSize: '18px',
  },
  info: {
    fontSize: '18px',
  },
  input: {
    fontSize: '18px',
    padding: '5px',
    width: '100%',
    borderRadius: '4px',
    border: '1px solid #ccc',
  },
  editButton: {
    padding: '10px 20px',
    backgroundColor: '#007BFF',
    color: 'white',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
    fontSize: '16px',
    marginTop: '10px',
  },
  changePasswordButton: {
    padding: '10px 20px',
    backgroundColor: '#6c757d', // Bootstrap's secondary color
    color: 'white',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
    fontSize: '16px',
    marginTop: '10px',
  },
  saveButton: {
    padding: '10px 20px',
    backgroundColor: '#28a745',
    color: 'white',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
    fontSize: '16px',
    marginTop: '10px',
  },
  deleteButtonContainer: {
    textAlign: 'center',
    marginTop: '20px',
  },
  deleteButton: {
    padding: '10px 20px',
    backgroundColor: '#dc3545', // Bootstrap's danger red color
    color: 'white',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
    fontSize: '16px',
  },
};

export default PersonalInfo;
