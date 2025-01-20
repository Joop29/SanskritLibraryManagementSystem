import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import UserBookReturns from '../UserBookReturns';

// Mock useNavigate
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate
}));

// Mock fetch to control API responses
global.fetch = jest.fn(() => Promise.resolve({
  ok: true,
  json: () => Promise.resolve([]), // Default empty response for all tests, override in specific tests
}));

describe('UserBookReturns Component', () => {
  beforeEach(() => {
    fetch.mockClear();
    mockNavigate.mockClear();
    localStorage.clear();
  });

  test('renders and fetches orders', async () => {
    localStorage.setItem('user', JSON.stringify({ _id: '123' }));
    fetch.mockImplementationOnce(() => Promise.resolve({
      ok: true,
      json: () => Promise.resolve([
        {
          _id: 'order1',
          status: 'Picked Up',
          items: [{ title: 'Book 1' }],
          orderDate: '2021-01-01',
          returnLocation: 'Library',
          returnDate: '2021-01-10',
          returnTime: '10:00 AM'
        }
      ])
    }));

    render(<BrowserRouter><UserBookReturns /></BrowserRouter>);

    await waitFor(() => {
      expect(fetch).toHaveBeenCalled();
      expect(screen.queryByText('Loading book returns...')).toBeNull();
    });

    expect(screen.getByText('Book Returns')).toBeInTheDocument();
  });

  test('handles user not found', async () => {
    render(<BrowserRouter><UserBookReturns /></BrowserRouter>);

    await waitFor(() => {
      expect(screen.getByText('No user found. Please log in.')).toBeInTheDocument();
    });
  });

  test('navigate to schedule return when button clicked', async () => {
    localStorage.setItem('user', JSON.stringify({ _id: '123' }));
    fetch.mockImplementationOnce(() => Promise.resolve({
      ok: true,
      json: () => Promise.resolve([
        {
          _id: 'order1',
          status: 'Picked Up',
          items: [{ title: 'Book 1' }],
          orderDate: '2021-01-01',
          returnLocation: 'Library',
          returnDate: '2021-01-10',
          returnTime: '10:00 AM'
        }
      ])
    }));

    render(<BrowserRouter><UserBookReturns /></BrowserRouter>);

    await waitFor(() => {
      expect(fetch).toHaveBeenCalled();
      expect(screen.queryByText('Loading book returns...')).toBeNull();
    });

    const scheduleButton = screen.getByText(/Schedule Return/i);
    fireEvent.click(scheduleButton);

    expect(mockNavigate).toHaveBeenCalledWith('/schedule-return?id=order1');
  });

  // Additional tests can be added here to cover more scenarios
});
