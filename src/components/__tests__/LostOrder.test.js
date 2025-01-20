import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter as Router } from 'react-router-dom';
import LostOrder from '../LostOrder';

beforeEach(() => {
  // Mock the global fetch function with correct structure
  global.fetch = jest.fn(() =>
    Promise.resolve({
      ok: true,
      json: () =>
        Promise.resolve([
          {
            _id: '1',
            userEmail: 'user@example.com',
            items: [{ title: 'Book 1' }, { title: 'Book 2' }],
            orderDate: '2023-11-28T00:00:00.000Z',
            status: 'Lost',
          },
        ]),
    })
  );

  // Suppress console.log
  jest.spyOn(console, 'log').mockImplementation(() => {});
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('LostOrder Component', () => {
  it('renders without crashing and shows "Lost Orders" after loading', async () => {
    render(
      <Router>
        <LostOrder />
      </Router>
    );

    // Wait for the "Lost Orders" heading to appear
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Lost Orders/i })).toBeInTheDocument();
    });

    // Verify the data rendered in the table
    expect(screen.getByText('user@example.com')).toBeInTheDocument();

    // Check book titles individually to avoid ambiguity
    expect(screen.getByText(/Book 1/i)).toBeInTheDocument();
    expect(screen.getByText(/Book 2/i)).toBeInTheDocument();

    // Check the "Lost" status in the table row (use closest element scope)
    const statusCell = screen.getAllByRole('cell', { name: /Lost/i });
    expect(statusCell.length).toBeGreaterThan(0); // Ensure the status exists in the table
  });
});
