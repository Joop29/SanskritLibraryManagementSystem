import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import BooksOnOrder from '../BooksOnOrder';

const mockOrders = [
  {
    _id: '1',
    items: [{ title: 'Book A' }],
    userEmail: 'user1@example.com',
    orderDate: '2023-11-28T00:00:00.000Z',
    pickupLocation: 'Library A',
    pickupDate: '2023-11-29T00:00:00.000Z',
    pickupTime: '10:00 AM',
    status: 'Pending Pickup',
  },
];

global.fetch = jest.fn();

beforeEach(() => {
  jest.clearAllMocks();
});

test('renders BooksOnOrder component title', async () => {
  fetch.mockResolvedValueOnce({
    ok: true,
    json: async () => mockOrders,
  });

  render(<BooksOnOrder />);

  await waitFor(() => expect(screen.getByText('Books on Order')).toBeInTheDocument());
});

test('renders "No books on order" message when no orders are fetched', async () => {
  fetch.mockResolvedValueOnce({
    ok: true,
    json: async () => [],
  });

  render(<BooksOnOrder />);

  await waitFor(() =>
    expect(screen.getByText('No books on order right now.')).toBeInTheDocument()
  );
});
