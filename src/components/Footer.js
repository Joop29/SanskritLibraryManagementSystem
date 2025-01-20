import React from 'react';
import { useTranslation } from 'react-i18next';

const Footer = () => {
  const { t } = useTranslation();

  const footerStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '20px',
    backgroundColor: 'black',
    color: 'white',
    alignItems: 'flex-start',
  };

  const leftColumnStyle = {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
  };

  const rightColumnStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    width: '30%',
  };

  const columnTitleStyle = {
    fontWeight: 'bold',
    marginBottom: '15px',
  };

  const linkStyle = {
    textDecoration: 'none',
    color: 'white',
    marginBottom: '10px',
  };

  const copyrightStyle = {
    marginTop: '20px',
  };

  return (
    <footer style={footerStyle}>
      <div style={leftColumnStyle}>
        <h3 style={{ marginBottom: '10px' }}>Samskrita Bharati</h3>
        <br />
        <p>{t('rights_reserved')}</p>
        <br /><br />
        <p>{t('footer_description')}</p>
      </div>
      <div style={rightColumnStyle}>
        <div>
          <h4 style={columnTitleStyle}>{t('quick_links')}</h4><br />
          <a href="/" style={linkStyle}>{t('home')}</a><br /><br />
          <a href="/browse-books" style={linkStyle}>{t('catalog')}</a><br /><br />
          <a href="/cart" style={linkStyle}>{t('your_cart')}</a>
        </div>
        <div>
          <h4 style={columnTitleStyle}>{t('connect')}</h4><br />
          <a href="https://www.facebook.com/@samskritbharati/" style={linkStyle}>{t('facebook')}</a><br /><br />
          <a href="https://www.instagram.com/samskritbharati/" style={linkStyle}>{t('instagram')}</a><br /><br />
          <a href="https://x.com/samskritbharati?lang=en" style={linkStyle}>{t('twitter')}</a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
