import React from 'react';
import { render, screen } from '@testing-library/react';
import Home from '../Home';
import { useTranslation } from 'react-i18next';

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key) => key, // Mock translation function to return the key as the text
  }),
}));

describe('Home Component', () => {
  test('renders feature title and description', () => {
    render(<Home />);
    
    // Check that the feature title and description are rendered
    expect(screen.getByText('home_feature_title')).toBeInTheDocument();
    expect(screen.getByText('home_feature_description')).toBeInTheDocument();
  });

  test('renders feature list items', () => {
    render(<Home />);
    
    // Check that each list item is rendered
    expect(screen.getByText('feature_user_registration')).toBeInTheDocument();
    expect(screen.getByText('feature_book_transactions')).toBeInTheDocument();
    expect(screen.getByText('feature_advanced_features')).toBeInTheDocument();
  });
});
