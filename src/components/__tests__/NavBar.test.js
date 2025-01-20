import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import NavBar from '../NavBar';
import { waitFor } from '@testing-library/react';

const mockChangeLanguage = jest.fn();
jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: key => key, // Returns the key as the translation
    i18n: {
      changeLanguage: mockChangeLanguage
    }
  }),
}));

// Mock useNavigate
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate
}));

// Mock localStorage
const localStorageMock = (function() {
  let store = {};
  return {
    getItem: function(key) {
      return store[key] || null;
    },
    setItem: function(key, value) {
      store[key] = value.toString();
    },
    removeItem: function(key) {
      delete store[key];
    },
    clear: function() {
      store = {};
    }
  };
})();

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock
});

describe('NavBar Component', () => {
  beforeEach(() => {
    mockChangeLanguage.mockClear();
    window.localStorage.clear();
    mockNavigate.mockClear();

    window.localStorage.setItem('language', 'en');
  });

  test('renders NavBar and checks initial language set', async () => {
    render(<BrowserRouter><NavBar /></BrowserRouter>);

    expect(mockChangeLanguage).toHaveBeenCalledWith('en');
    mockChangeLanguage.mockClear(); // Clear mock to ignore the initial setup call

    const saButton = screen.getByText('SA');
    fireEvent.click(saButton);

    // Wait for the changeLanguage to be called after state updates
    await waitFor(() => {
      expect(mockChangeLanguage).toHaveBeenCalledWith('sa');
    });

    expect(window.localStorage.getItem('language')).toBe('sa');
  });
});