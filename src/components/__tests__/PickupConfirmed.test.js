// PickupConfirmed.test.js
import React from 'react';
import { render, screen } from '@testing-library/react';
import { useTranslation } from 'react-i18next';
import PickupConfirmed from '../PickupConfirmed';

// Mock useTranslation hook
jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key) => key,
  }),
}));

describe('PickupConfirmed Component', () => {
  test('renders the confirmation image with correct alt text', () => {
    render(<PickupConfirmed />);
    
    const image = screen.getByAltText('order_confirmed');
    expect(image).toBeInTheDocument();
    expect(image).toHaveAttribute('src', 'https://cdn.pixabay.com/photo/2016/03/31/14/37/check-mark-1292787_1280.png');
  });

  test('renders confirmation and thank you messages', () => {
    render(<PickupConfirmed />);
    
    expect(screen.getByText('pickup_confirmed')).toBeInTheDocument();
    expect(screen.getByText('thank_you_for_shopping')).toBeInTheDocument();
    expect(screen.getByText('check_pickup_details')).toBeInTheDocument();
  });
});
