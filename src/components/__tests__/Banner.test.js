import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Banner from '../Banner';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

// Mock the useTranslation hook
jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: key => key  // Just return the key as the translated value
  }),
}));

// Setup a consistent mock for useNavigate
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),  // Import and retain the original functionalities
  useNavigate: () => mockNavigate
}));

describe('Banner Component', () => {
  beforeEach(() => {
    mockNavigate.mockClear(); // Clear mock history before each test
  });

  test('renders Banner correctly', () => {
    render(
      <BrowserRouter>
        <Banner />
      </BrowserRouter>
    );

    // Check if the text elements from translations are rendered
    expect(screen.getByText('banner_title')).toBeInTheDocument();
    expect(screen.getByText('banner_description')).toBeInTheDocument();
    expect(screen.getByText('browse_books')).toBeInTheDocument();
  });

  test('navigation works when button is clicked', () => {
    render(
      <BrowserRouter>
        <Banner />
      </BrowserRouter>
    );

    // Simulate button click and check navigation
    const button = screen.getByText('browse_books');
    fireEvent.click(button);
    expect(mockNavigate).toHaveBeenCalledWith('/browse-books');
  });
});
