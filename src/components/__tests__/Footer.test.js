import React from 'react';
import { render, screen } from '@testing-library/react';
import Footer from '../Footer';
import { useTranslation } from 'react-i18next';

// Mock the useTranslation hook
jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key) => key,  // Just return the key as the translated value
  }),
}));

describe('Footer Component', () => {
  test('renders footer content', () => {
    render(<Footer />);

    // Test if the footer renders the expected static content
    expect(screen.getByText('Samskrita Bharati')).toBeInTheDocument();
    expect(screen.getByText('rights_reserved')).toBeInTheDocument();
    expect(screen.getByText('footer_description')).toBeInTheDocument();

    // Test if the links are rendered with the appropriate hrefs
    expect(screen.getByText('home').closest('a')).toHaveAttribute('href', '/');
    expect(screen.getByText('catalog').closest('a')).toHaveAttribute('href', '/browse-books');
    expect(screen.getByText('your_cart').closest('a')).toHaveAttribute('href', '/cart');

    // Test if the social media links are correctly rendered
    expect(screen.getByText('facebook').closest('a')).toHaveAttribute('href', 'https://www.facebook.com/@samskritbharati/');
    expect(screen.getByText('instagram').closest('a')).toHaveAttribute('href', 'https://www.instagram.com/samskritbharati/');
    expect(screen.getByText('twitter').closest('a')).toHaveAttribute('href', 'https://x.com/samskritbharati?lang=en');
  });
});
