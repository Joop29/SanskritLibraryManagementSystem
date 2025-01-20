import React from 'react';
import { useTranslation } from 'react-i18next';
import './VerificationFailed.css';

function VerificationFailed() {
  const { t } = useTranslation();

  return (
    <div className="verification-failed-container">
      <h2 className="verification-failed-title">{t('verification_failed')}</h2>
      <br />
      <p className="verification-failed-text">{t('verification_failed_message')}</p>
    </div>
  );
}

export default VerificationFailed;
