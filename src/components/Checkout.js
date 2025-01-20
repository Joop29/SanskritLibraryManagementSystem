import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const Checkout = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
  });
  const [phoneError, setPhoneError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem('user'));
    if (storedUser && storedUser.email) {
      setFormData((prevData) => ({
        ...prevData,
        email: storedUser.email,
      }));
    }
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });

    if (name === 'phoneNumber') {
      const phonePattern = /^[0-9]{10}$/;
      if (!phonePattern.test(value)) {
        setPhoneError(t('invalid_phone_number'));
      } else {
        setPhoneError('');
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (phoneError) {
      alert(phoneError);
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Network response was not ok');
      }

      const data = await response.json();
      alert(data.message);
      navigate('/order-confirmed');
    } catch (error) {
      console.error('Error checking out:', error);
      alert(error.message || t('error_checking_out'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      style={{
        fontFamily: '"Arial", sans-serif',
        maxWidth: '600px',
        margin: 'auto',
        padding: '20px',
        backgroundColor: '#fff',
        boxShadow: '0 0 10px rgba(0, 0, 0, 0.1)',
      }}
    >
      <h2
        style={{
          borderBottom: '1px solid #eaeaea',
          paddingBottom: '10px',
          marginBottom: '20px',
        }}
      >
        {t('fill_out_info')}
      </h2>
      <form
        onSubmit={handleSubmit}
        style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}
      >
        <input
          type="text"
          placeholder={t('first_name')}
          name="firstName"
          value={formData.firstName}
          onChange={handleChange}
          required
          style={{
            padding: '10px',
            fontSize: '16px',
            border: '1px solid #eaeaea',
          }}
        />
        <input
          type="text"
          placeholder={t('last_name')}
          name="lastName"
          value={formData.lastName}
          onChange={handleChange}
          required
          style={{
            padding: '10px',
            fontSize: '16px',
            border: '1px solid #eaeaea',
          }}
        />
        <input
          type="email"
          placeholder={t('email_address')}
          name="email"
          value={formData.email}
          readOnly
          required
          style={{
            padding: '10px',
            fontSize: '16px',
            border: '1px solid #eaeaea',
            backgroundColor: '#f5f5f5',
          }}
        />
        <input
          type="tel"
          placeholder={t('phone_number')}
          name="phoneNumber"
          value={formData.phoneNumber}
          onChange={handleChange}
          required
          style={{
            padding: '10px',
            fontSize: '16px',
            border: '1px solid #eaeaea',
          }}
        />
        {phoneError && (
          <span style={{ color: 'red', fontSize: '14px' }}>{phoneError}</span>
        )}
        <button
          type="submit"
          style={{
            padding: '10px',
            fontSize: '16px',
            backgroundColor: 'black',
            color: '#fff',
            border: 'none',
            cursor: 'pointer',
          }}
          disabled={isSubmitting}
        >
          {isSubmitting ? t('processing') : t('submit_order')}
        </button>
      </form>
    </div>
  );
};

export default Checkout;
