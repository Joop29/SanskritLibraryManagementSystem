import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter as Router } from 'react-router-dom';
import PastOrders from '../PastOrders';

// Mock data for testing
const mockPastOrders = [
  {
    _id: '1',
    items: [
      {
        isbn: '1234567890',
        title: 'Test Book 1',
        image: 'test-image-1.jpg',
        publication: 'Test Publication 1',
        standard: 'Test Standard 1',
        description: 'Test Description 1',
      },
    ],
    orderDate: '2023-12-01T00:00:00.000Z',
    status: 'Delivered',
  },
  {
    _id: '2',
    items: [
      {
        isbn: '0987654321',
        title: 'Test Book 2',
        image: 'test-image-2.jpg',
        publication: 'Test Publication 2',
        standard: 'Test Standard 2',
        description: 'Test Description 2',
      },
    ],
    orderDate: '2023-11-01T00:00:00.000Z',
    status: 'Shipped',
  },
];

const mockUser = {
  _id: 'test-user-id',
};

// Suppress specific logs and warnings
beforeAll(() => {
  jest.spyOn(console, 'log').mockImplementation((message) => {
    if (!message.includes('Reorder button clicked') && !message.includes('Redirecting to cart')) {
      console.log(message);
    }
  });

  jest.spyOn(console, 'error').mockImplementation((message) => {
    if (
      !message.includes(
        'Warning: An update to BrowserRouter inside a test was not wrapped in act(...)'
      )
    ) {
      console.error(message);
    }
  });

  jest.spyOn(console, 'warn').mockImplementation((message) => {
    if (
      !message.includes('Warning: Some other warning you want to suppress')
    ) {
      console.warn(message);
    }
  });
});

afterAll(() => {
  console.log.mockRestore();
  console.error.mockRestore();
  console.warn.mockRestore();
});

beforeEach(() => {
  localStorage.setItem('user', JSON.stringify(mockUser));
});

afterEach(() => {
  localStorage.clear();
});

test('renders PastOrders component with orders', () => {
  render(
    <Router>
      <PastOrders pastOrders={mockPastOrders} />
    </Router>
  );

  // Check for heading
  expect(screen.getByText(/Past Orders/i)).toBeInTheDocument();

  // Check for book titles
  expect(screen.getByText('Test Book 1')).toBeInTheDocument();
  expect(screen.getByText('Test Book 2')).toBeInTheDocument();

  // Check for order statuses
  expect(screen.getByText('Delivered')).toBeInTheDocument();
  expect(screen.getByText('Shipped')).toBeInTheDocument();

  // Check for reorder buttons
  expect(screen.getAllByText(/Reorder/i)).toHaveLength(2);
});

test('renders "No past orders found" when no orders are provided', () => {
  render(
    <Router>
      <PastOrders pastOrders={[]} />
    </Router>
  );

  expect(screen.getByText(/No past orders found/i)).toBeInTheDocument();
});

test('handles reorder button click', () => {
  const mockFetch = jest.fn(() =>
    Promise.resolve({
      status: 200,
      json: () => Promise.resolve({ redirectToCart: true }),
    })
  );

  global.fetch = mockFetch;

  render(
    <Router>
      <PastOrders pastOrders={mockPastOrders} />
    </Router>
  );

  const reorderButton = screen.getAllByText(/Reorder/i)[0];
  fireEvent.click(reorderButton);

  expect(mockFetch).toHaveBeenCalledWith('/api/dashboard/reorder/test-user-id', expect.any(Object));
});

test('shows error when user is not logged in', () => {
  localStorage.clear(); // Remove user from localStorage

  render(
    <Router>
      <PastOrders pastOrders={mockPastOrders} />
    </Router>
  );

  const reorderButton = screen.getAllByText(/Reorder/i)[0];
  fireEvent.click(reorderButton);

  expect(screen.getByText(/You must be logged in to reorder a book./i)).toBeInTheDocument();
});
