jest.mock('axios', () => ({
  get: jest.fn(),
  post: jest.fn(),
}));

import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { BrowserRouter as Router } from 'react-router-dom';
import BookDetails from '../BookDetails';

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key) => key,
  }),
  Trans: ({ children }) => children,
}));

const mockAxios = require('axios');

const mockBook = {
  _id: '1',
  title: 'Sample Book',
  publication: 'Sample Publisher',
  standard: '10',
  isbn: '1234567890123',
  description: 'A sample book description.',
  image: 'http://example.com/sample-book.jpg',
  publicationYear: '2023',
  availableCopies: 5,
};

beforeEach(() => {
  jest.clearAllMocks();
  localStorage.setItem(
    'user',
    JSON.stringify({ email: 'testuser@example.com', role: 'user' })
  );
});

afterEach(() => {
  localStorage.clear();
});

test('renders BookDetails component with fetched data', async () => {
  mockAxios.get.mockResolvedValueOnce({ data: mockBook });

  render(
    <Router>
      <BookDetails />
    </Router>
  );

  await waitFor(() => screen.getByText('book_preview'));

  expect(screen.getByText('Sample Book')).toBeInTheDocument();
  expect(screen.getByText(/Sample Publisher/i)).toBeInTheDocument();
  expect(screen.getByText('1234567890123')).toBeInTheDocument();
  expect(screen.getByText(/A sample book description./i)).toBeInTheDocument();
  expect(screen.getByText('2023')).toBeInTheDocument();

  expect(screen.getByText('add_to_cart')).toBeInTheDocument();
});

test('shows out-of-stock message when no available copies', async () => {
  mockAxios.get.mockResolvedValueOnce({
    data: { ...mockBook, availableCopies: 0 },
  });

  render(
    <Router>
      <BookDetails />
    </Router>
  );

  await waitFor(() => screen.getByText('book_preview'));

  expect(screen.getByText('out_of_stock')).toBeInTheDocument();
  expect(screen.queryByText('add_to_cart')).not.toBeInTheDocument();
});

