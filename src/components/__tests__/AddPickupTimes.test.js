import React from 'react';
import { render } from '@testing-library/react';
import AddPickupTimes from '../AddPickupTimes'; // Adjust the import path as necessary.

// Mock axios to avoid actual API calls
jest.mock('axios', () => ({
  get: jest.fn(() => Promise.resolve({ data: [] })),
  post: jest.fn(() => Promise.resolve()),
  delete: jest.fn(() => Promise.resolve()),
}));

// Suppress act() warnings
const originalError = console.error;
beforeAll(() => {
  console.error = (...args) => {
    if (/Warning.*not wrapped in act/.test(args[0])) {
      return;
    }
    originalError.call(console, ...args);
  };
});

afterAll(() => {
  console.error = originalError;
});

describe('AddPickupTimes', () => {
  it('renders without crashing', () => {
    render(<AddPickupTimes />);
  });
});
