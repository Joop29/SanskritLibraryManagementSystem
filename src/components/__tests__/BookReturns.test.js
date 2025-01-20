import React from 'react';
import { render } from '@testing-library/react';
import BookReturns from '../BookReturns'; // Adjust the path as necessary.

// Mock fetch API
global.fetch = jest.fn(() =>
  Promise.resolve({
    ok: true,
    json: () => Promise.resolve([]), // Assuming the endpoint returns an empty array
  })
);

describe('BookReturns', () => {
  beforeEach(() => {
    fetch.mockClear();
  });

  it('renders without crashing', async () => {
    const { findByText } = render(<BookReturns />);
    const loadingText = await findByText(/loading.../i);
    expect(loadingText).toBeInTheDocument();
  });
});
