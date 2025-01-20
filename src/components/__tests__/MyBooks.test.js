import React from 'react';
import { render, screen } from '@testing-library/react';
import MyBooks from '../MyBooks';
import { useTranslation } from 'react-i18next';

// Mock the useTranslation hook
jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key) => key, // Return the key as text for testing
  }),
}));

describe('MyBooks Component', () => {
  test('renders the MyBooks component with title, subtitle, and features list', () => {
    render(<MyBooks />);

    // Check that the title and subtitle are rendered
    expect(screen.getByText('feature_section_title')).toBeInTheDocument();
    expect(screen.getByText('feature_section_subtitle')).toBeInTheDocument();

    // Check that the feature list items are rendered
    expect(screen.getByText('feature_list_wide_selection')).toBeInTheDocument();
    expect(screen.getByText('feature_list_detailed_descriptions')).toBeInTheDocument();
    expect(screen.getByText('feature_list_easy_navigation')).toBeInTheDocument();
  });

  test('renders the main image', () => {
    render(<MyBooks />);

    // Check that the image is rendered with the correct src and alt text
    const img = screen.getByRole('img', { name: /busy city street/i });
    expect(img).toHaveAttribute('src', 'https://images.unsplash.com/photo-1517732306149-e8f829eb588a?q=80&w=2072&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D');
  });
});
