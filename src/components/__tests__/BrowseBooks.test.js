import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import BrowseBooks from '../BrowseBooks';

// Mocking the BookCard, Sorting, and Search components
jest.mock('../BookCard', () => ({ book }) => <div data-testid="book-card">{book.title}</div>);
jest.mock('../Sorting', () => ({ sortBooks }) => (
  <select data-testid="sorting" onChange={(e) => sortBooks(e.target.value)}>
    <option value="asc">Asc</option>
    <option value="desc">Desc</option>
  </select>
));
jest.mock('../Search', () => ({ filterBooks }) => (
  <input
    data-testid="search"
    onChange={(e) => filterBooks(e.target.value)}
    placeholder="Search books"
  />
));

// Mock the fetch API
global.fetch = jest.fn(() =>
  Promise.resolve({
    ok: true,
    headers: {
      get: () => 'application/json',
    },
    json: () =>
      Promise.resolve([
        { _id: '1', title: 'Book One', author: 'Author A', isbn: '1111', image: 'image1.jpg' },
        { _id: '2', title: 'Book Two', author: 'Author B', isbn: '2222', image: 'image2.jpg' },
      ]),
  })
);

describe('BrowseBooks Component', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  test('renders search and sorting components', () => {
    render(<BrowseBooks />);
    
    // Check that the search and sorting components are rendered
    expect(screen.getByTestId('search')).toBeInTheDocument();
    expect(screen.getByTestId('sorting')).toBeInTheDocument();
  });

  test('displays "No books found" message when no books match the search criteria', async () => {
    render(<BrowseBooks />);

    // Simulate entering a search term with no matching books
    fireEvent.change(screen.getByTestId('search'), { target: { value: 'Nonexistent Book' } });

    // Check that "No books found" is displayed
    expect(screen.getByText('No books found')).toBeInTheDocument();
  });
});
