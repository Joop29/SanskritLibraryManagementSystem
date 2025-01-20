import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

const NavBar = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user')); // Retrieve user data from localStorage
  const [dropdownOpen, setDropdownOpen] = useState(false); // Control dropdown visibility
  const [errorMessage, setErrorMessage] = useState(''); // State to hold error message

  // Change language and store the preference in localStorage
  const changeLanguage = (language) => {
    i18n.changeLanguage(language);
    localStorage.setItem('language', language); // Store language preference
  };

  // Handle logout
  const handleLogout = () => {
    localStorage.removeItem('user'); // Clear user data from localStorage
    navigate('/login'); // Redirect to login page
  };

  // Handle disabled account navigation
  const handleDashboardNavigation = (path) => {
    if (user && user.disabled) {
      // If the account is disabled, show an error message and redirect to "Contact Us"
      setErrorMessage(t('account_disabled_message'));
      setTimeout(() => {
        setErrorMessage(''); // Clear the error message
        navigate('/contact');
      }, 3000); // Show the message briefly before redirecting
    } else {
      navigate(path);
    }
  };

  // Set language on page load based on saved preference
  useEffect(() => {
    const savedLanguage = localStorage.getItem('language') || 'en'; // Default to 'en' if no saved language
    i18n.changeLanguage(savedLanguage);
  }, [i18n]);

  // Close the dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (event.target.closest('.dropdown') === null) {
        setDropdownOpen(false);
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, []);

  const navBarStyle = {
    backgroundColor: 'black',
    color: 'white',
    display: 'flex',
    justifyContent: 'space-between',
    padding: '20px',
    alignItems: 'center',
    flexDirection: window.innerWidth < 768 ? 'column' : 'row', // Switch layout on small screens
  };

  const navItemStyle = {
    textDecoration: 'none',
    color: 'white',
    margin: '0 10px',
    backgroundColor: 'black',
    cursor: 'pointer',
  };

  const dropdownStyle = {
    position: 'absolute',
    top: '100%',
    right: '0',
    backgroundColor: 'white',
    color: 'black',
    boxShadow: '0px 8px 16px rgba(0, 0, 0, 0.1)',
    zIndex: '1',
    listStyle: 'none',
    padding: '10px',
    display: dropdownOpen ? 'block' : 'none', // Show or hide dropdown
    fontSize: '16px', // Consistent font size
  };

  const dropdownItemStyle = {
    padding: '10px',
    textDecoration: 'none',
    color: 'black',
    cursor: 'pointer',
    fontSize: '16px', // Ensure consistent text size
  };

  // Styles for the language buttons (EN/SA)
  const languageButtonStyle = {
    backgroundColor: '#007BFF',
    color: 'white',
    border: 'none',
    borderRadius: '5px',
    padding: '10px 20px',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    marginLeft: '10px',
    fontSize: '1rem',
  };

  // Styles for the "pressed" effect on the button
  const buttonPressAnimation = {
    transform: 'scale(0.95)',
    boxShadow: '0 5px 10px rgba(0, 0, 0, 0.2)',
  };

  const [isPressed, setIsPressed] = useState(false);

  const handleButtonPress = (language) => {
    setIsPressed(true);
    setTimeout(() => {
      setIsPressed(false);
      changeLanguage(language);
    }, 150); // Duration of "press" animation
  };

  return (
    <nav style={navBarStyle}>
      <a href="/" style={{ ...navItemStyle, fontWeight: 'bold', fontSize: '24px' }}>
        {t('website_title')}
      </a>
      <div>
        <a href="/" style={navItemStyle}>{t('home')}</a>
        <a href="/MyBooks" style={navItemStyle}>{t('learn')}</a>
        <a href="/cart" style={navItemStyle}>{t('your_cart')}</a>
        <a href="/contact" style={navItemStyle}>{t('contact_us')}</a>
        {user ? (
          <div className="dropdown" style={{ position: 'relative', display: 'inline-block' }}>
            <span
              onClick={() => setDropdownOpen(!dropdownOpen)}
              style={{ ...navItemStyle, cursor: 'pointer', display: 'inline-flex', alignItems: 'center' }}
            >
              {user.name} <span style={{ marginLeft: '5px', transform: dropdownOpen ? 'rotate(180deg)' : 'rotate(0)', transition: 'transform 0.3s' }}>▼</span>
            </span>

            <ul style={dropdownStyle}>
            {user.role === 'user' && (
              <li>
                <button
                  onClick={() => handleDashboardNavigation(`/dashboard/${user._id}/personal-info`)}
                  style={{ ...dropdownItemStyle, background: 'none', border: 'none', textAlign: 'left' }}
                >
                  {t('personalized_dashboard')}
                </button>
              </li>
            )}
              {user.role === 'admin' && (
                <li>
                  <button
                    onClick={() => handleDashboardNavigation(`/admin-dashboard/${user._id}/books-on-order`)}
                    style={{ ...dropdownItemStyle, background: 'none', border: 'none', textAlign: 'left' }}
                  >
                    {t('admin_dashboard')}
                  </button>
                </li>
              )}
              <li>
                <button onClick={() => handleDashboardNavigation(`/change-password`)} style={{ ...dropdownItemStyle, background: 'none', border: 'none', textAlign: 'left' }}>
                  {t('change_password_title')}
                </button>
              </li>
              <li>
                <button onClick={handleLogout} style={{ ...dropdownItemStyle, background: 'none', border: 'none', textAlign: 'left' }}>
                  {t('logout')}
                </button>
              </li>
            </ul>
          </div>
        ) : (
          <>
            <a href="/login" style={navItemStyle}>{t('log_in')}</a>
            <a href="/signup" style={navItemStyle}>{t('sign_up')}</a>
          </>
        )}
        
        <button 
          onClick={() => handleButtonPress('en')} 
          style={{ ...languageButtonStyle, transform: isPressed ? 'scale(0.95)' : 'scale(1)', boxShadow: isPressed ? '0 5px 10px rgba(0, 0, 0, 0.2)' : 'none' }}>
          EN
        </button>
        <button 
          onClick={() => handleButtonPress('sa')} 
          style={{ ...languageButtonStyle, transform: isPressed ? 'scale(0.95)' : 'scale(1)', boxShadow: isPressed ? '0 5px 10px rgba(0, 0, 0, 0.2)' : 'none' }}>
          SA
        </button>
      </div>

      {errorMessage && (
        <div style={{ position: 'absolute', bottom: '10px', left: '50%', transform: 'translateX(-50%)', background: 'red', color: 'white', padding: '10px', borderRadius: '5px' }}>
          {errorMessage}
        </div>
      )}
    </nav>
  );
};

export default NavBar;
