import React from 'react';
import { render, fireEvent, waitFor, screen } from '@testing-library/react';
import AddBook from '../AddBook';
import axios from 'axios';

jest.mock('axios', () => ({
  get: jest.fn(),
  post: jest.fn(),
  delete: jest.fn(),
}));

describe('AddBook Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    // Mock response for the GET books request
    axios.get.mockResolvedValue({
      data: [
        {
          _id: '1',
          title: 'Sample Book',
          publication: 'Sample Publication',
          standard: '10',
          isbn: '1234567890123',
          description: 'A sample book description.',
          publicationYear: '2021',
          availableCopies: '5',
          image: 'https://via.placeholder.com/150',
        },
      ],
    });

    // Mock response for adding a book
    axios.post.mockResolvedValue({
      data: {
        _id: '2',
        title: 'New Book',
        publication: 'New Publication',
        standard: '12',
        isbn: '1234567890124',
        description: 'New book description.',
        publicationYear: '2023',
        availableCopies: '10',
        image: 'https://via.placeholder.com/150',
      },
    });
  });

  it('renders the AddBook component and fetches books', async () => {
    render(<AddBook />);

    // Ensure "Loading..." is displayed initially
    expect(screen.getByText('Loading...')).toBeInTheDocument();

    // Wait for the books to be fetched and displayed
    await waitFor(() => {
      expect(screen.getByText('Sample Book')).toBeInTheDocument();
    });
  });

  it('opens the modal when "Add Book" is clicked', async () => {
    render(<AddBook />);

    // Wait for the "Add Book" button to appear (after loading)
    await waitFor(() => expect(screen.getByText('Add Book')).toBeInTheDocument());

    fireEvent.click(screen.getByText('Add Book'));
    expect(screen.getByText('Add a New Book')).toBeInTheDocument();
  });
});
