import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter as Router } from 'react-router-dom';
import UserCancelledOrders from '../UserCancelledOrders';

// Mock Data for Cancelled Orders
const mockCancelledOrders = [
  {
    _id: '1',
    items: [
      { title: 'Book A' },
      { title: 'Book B' },
    ],
    orderDate: '2023-12-01T00:00:00.000Z',
  },
  {
    _id: '2',
    items: [{ title: 'Book C' }],
    orderDate: '2023-11-20T00:00:00.000Z',
  },
];

beforeEach(() => {
  jest.clearAllMocks();
  localStorage.setItem('user', JSON.stringify({ _id: 'test-user-id' }));
});

afterEach(() => {
  localStorage.clear();
});

global.fetch = jest.fn();

test('renders UserCancelledOrders component with cancelled orders', async () => {
  global.fetch.mockResolvedValueOnce({
    ok: true,
    json: async () => mockCancelledOrders,
  });

  render(
    <Router>
      <UserCancelledOrders />
    </Router>
  );

  // Loading state
  expect(screen.getByText(/Loading cancelled orders.../i)).toBeInTheDocument();

  // Wait for data to load
  await waitFor(() => screen.getByText('Cancelled Orders'));

  // Assert table contents
  expect(
    screen.getByText((content, element) => element.textContent.trim() === 'Book A, Book B')
  ).toBeInTheDocument();
  expect(
    screen.getByText((content, element) => element.textContent.trim() === '11/30/2023')
  ).toBeInTheDocument();
  expect(screen.getByText('Book C')).toBeInTheDocument();
  expect(
    screen.getByText((content, element) => element.textContent.trim() === '11/19/2023')
  ).toBeInTheDocument();
});

test('renders "No cancelled orders found" when API returns empty list', async () => {
  global.fetch.mockResolvedValueOnce({
    ok: true,
    json: async () => [],
  });

  render(
    <Router>
      <UserCancelledOrders />
    </Router>
  );

  // Loading state
  expect(screen.getByText(/Loading cancelled orders.../i)).toBeInTheDocument();

  // Wait for empty state
  await waitFor(() => screen.getByText('No cancelled orders found.'));
  expect(screen.queryByRole('table')).not.toBeInTheDocument();
});

test('handles API error gracefully', async () => {
  global.fetch.mockResolvedValueOnce({
    ok: false,
    status: 500,
    statusText: 'Internal Server Error',
  });

  render(
    <Router>
      <UserCancelledOrders />
    </Router>
  );

  // Loading state
  expect(screen.getByText(/Loading cancelled orders.../i)).toBeInTheDocument();

  // Wait for error message
  await waitFor(() => screen.getByText('HTTP error! status: 500'));
  expect(screen.queryByRole('table')).not.toBeInTheDocument();
});

test('handles missing user in localStorage', async () => {
  localStorage.clear(); // Simulate no user in localStorage

  render(
    <Router>
      <UserCancelledOrders />
    </Router>
  );

  // Wait for error message
  await waitFor(() => screen.getByText('No user found. Please log in.'));
  expect(screen.queryByRole('table')).not.toBeInTheDocument();
});
