import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import './Contact.css';

const Contact = () => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: '',
  });
  const [loading, setLoading] = useState(false);
  const [responseMessage, setResponseMessage] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevState) => ({
      ...prevState,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResponseMessage('');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();
      if (response.ok && data.message === 'Message sent successfully!') {
        setResponseMessage(t('message_sent_successfully'));
        setFormData({ name: '', email: '', message: '' });
      } else {
        setResponseMessage(data.message || t('message_send_failed'));
      }
    } catch (error) {
      console.error('Error submitting form:', error);
      setResponseMessage(t('message_send_failed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="contact-container">
      <h2>{t('contact_us')}</h2>
      <p>{t('contact_description')}</p>

      <form className="contact-form" onSubmit={handleSubmit}>
        <label htmlFor="name">{t('name_label')}</label>
        <input
          type="text"
          id="name"
          name="name"
          required
          onChange={handleChange}
          value={formData.name}
        />

        <label htmlFor="email">{t('email_label')}</label>
        <input
          type="email"
          id="email"
          name="email"
          required
          onChange={handleChange}
          value={formData.email}
        />

        <label htmlFor="message">{t('message_label')}</label>
        <textarea
          id="message"
          name="message"
          rows="6"
          required
          onChange={handleChange}
          value={formData.message}
        ></textarea>

        <button type="submit" disabled={loading}>
          {loading ? t('sending_button') : t('send_button')}
        </button>
      </form>

      {responseMessage && <p className="response-message">{responseMessage}</p>}

      <div className="email-contact">
        <h3>{t('alternative_contact')}</h3>
        <p>{t('email_contact_message')} <a href="mailto:samskritabharati2@gmail.com">samskritabharati2@gmail.com</a>.</p>
        <p>{t('email_contact_info')}</p>
      </div>
    </div>
  );
};

export default Contact;
