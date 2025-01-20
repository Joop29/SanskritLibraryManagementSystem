import React from 'react';
import { render, screen, waitFor, within } from '@testing-library/react';
import { BrowserRouter as Router } from 'react-router-dom';
import OrdersCompleted from '../OrdersCompleted';

beforeEach(() => {
  global.fetch = jest.fn(() =>
    Promise.resolve({
      ok: true,
      json: () =>
        Promise.resolve([
          {
            _id: '1',
            items: [{ title: 'Book 1' }, { title: 'Book 2' }],
            customerDetails: { firstName: 'John', lastName: 'Doe' },
            userEmail: 'john.doe@example.com',
            orderDate: '2023-11-27T00:00:00.000Z',
          },
        ]),
    })
  );
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('OrdersCompleted Component', () => {
  it('renders without crashing and displays completed orders', async () => {
    render(
      <Router>
        <OrdersCompleted />
      </Router>
    );

    // Wait for the heading to appear
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Completed Orders/i })).toBeInTheDocument();
    });

    // Validate table content
    const table = screen.getByRole('table');
    const rows = within(table).getAllByRole('row');

    // Ensure header and data rows exist
    expect(rows.length).toBeGreaterThan(1); // Header + at least 1 data row

    // Validate data row
    const dataRow = rows[1];
    expect(within(dataRow).getByText(/Book 1/)).toBeInTheDocument();
    expect(within(dataRow).getByText(/Book 2/)).toBeInTheDocument();
    expect(within(dataRow).getByText('John Doe')).toBeInTheDocument();
    expect(within(dataRow).getByText('john.doe@example.com')).toBeInTheDocument();

    // Handle date rendering by matching a formatted version
    const orderDate = new Date('2023-11-27T00:00:00.000Z').toLocaleDateString();
    expect(within(dataRow).getByText(orderDate)).toBeInTheDocument();
  });

  it('displays a no data message when there are no completed orders', async () => {
    global.fetch = jest.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve([]),
      })
    );

    render(
      <Router>
        <OrdersCompleted />
      </Router>
    );


    await waitFor(() => {
      expect(screen.getByText(/No completed orders found/i)).toBeInTheDocument();
    });
  });
});
