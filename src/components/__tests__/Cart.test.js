import React from 'react';
import { render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { BrowserRouter as Router } from 'react-router-dom'; // Import BrowserRouter
import Cart from '../Cart';

jest.mock('axios', () => ({
  get: jest.fn(() => Promise.resolve({ data: {} })), // Mock any axios.get calls within the component
}));

// Initialize i18next for testing
i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: {
        translation: {
          'your_cart': 'Your Cart',
          'cart_empty': 'Your cart is empty',
          'proceed_to_checkout': 'Proceed to Checkout',
          'continue_shopping': 'Continue Shopping',
          'loading': 'Loading...',
          'delete': 'Delete',
          'book_image': 'Book Image',
          'book_name': 'Book Name',
          'publication': 'Publication',
          'standard': 'Standard',
          'publicationYear': 'Publication Year',
          'action': 'Action'
        }
      }
    },
    lng: 'en',
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false
    }
  });

describe('Cart Component', () => {
  test('renders correctly', () => {
    render(
      <I18nextProvider i18n={i18n}>
        <Router>
          <Cart />
        </Router>
      </I18nextProvider>
    );

    expect(screen.getByText('Your Cart')).toBeInTheDocument();
    expect(screen.getByText('Continue Shopping')).toBeInTheDocument();
  });
});
