import React from 'react';
import { render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { initReactI18next } from 'react-i18next';
import i18n from 'i18next';
import VerificationFailed from '../VerificationFailed';

// Create a mock i18n instance
const mockI18n = i18n.createInstance().use(initReactI18next);
mockI18n.init({
  lng: 'en',
  resources: {
    en: {
      translation: {
        verification_failed: 'Verification Failed',
        verification_failed_message: 'Your verification attempt was unsuccessful.',
      },
    },
  },
  interpolation: { escapeValue: false }, // React already escapes values
});

test('renders VerificationFailed component with translated text', () => {
  render(
    <I18nextProvider i18n={mockI18n}>
      <VerificationFailed />
    </I18nextProvider>
  );

  // Assert the translated text
  expect(screen.getByText('Verification Failed')).toBeInTheDocument();
  expect(screen.getByText('Your verification attempt was unsuccessful.')).toBeInTheDocument();
});
