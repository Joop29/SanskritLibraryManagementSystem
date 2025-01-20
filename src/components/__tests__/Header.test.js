// Header.test.js
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Header from '../Header';

// Mock useNavigate and useTranslation hooks
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key) => key,
  }),
}));

// Utility function to render component with Router
const renderWithRouter = (ui) => {
  return render(<BrowserRouter>{ui}</BrowserRouter>);
};

describe('Header Component', () => {
  test('renders the header title and subtitle', () => {
    renderWithRouter(<Header />);
    
    expect(screen.getByText('header_title')).toBeInTheDocument();
    expect(screen.getByText('header_subtitle')).toBeInTheDocument();
  });

  test('renders the browse books and contact us buttons with correct text', () => {
    renderWithRouter(<Header />);
    
    expect(screen.getByText('browse_books_button')).toBeInTheDocument();
    expect(screen.getByText('contact_us_button')).toBeInTheDocument();
  });

  test('navigates to /browse-books when Browse Books button is clicked', () => {
    renderWithRouter(<Header />);
    
    const browseButton = screen.getByText('browse_books_button');
    fireEvent.click(browseButton);
    
    expect(mockNavigate).toHaveBeenCalledWith('/browse-books');
  });

  test('navigates to /contact when Contact Us button is clicked', () => {
    renderWithRouter(<Header />);
    
    const contactButton = screen.getByText('contact_us_button');
    fireEvent.click(contactButton);
    
    expect(mockNavigate).toHaveBeenCalledWith('/contact');
  });
});
