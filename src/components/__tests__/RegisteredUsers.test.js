import React from 'react';
import { render, waitFor } from '@testing-library/react';
import axios from 'axios';
import RegisteredUsers from '../RegisteredUsers'; // Adjust path as needed

// Place this at the top of your test file
jest.mock('axios', () => ({
    get: jest.fn(() => Promise.resolve({ data: [] }))
  }));
  

beforeEach(() => {
  axios.get.mockResolvedValue({
    data: [
      { _id: '1', name: 'John Doe', email: 'john@example.com', verified: true, createdAt: '2020-01-01', lastLoggedIn: '2020-02-01', disabled: false },
      { _id: '2', name: 'Jane Smith', email: 'jane@example.com', verified: false, createdAt: '2020-03-01', lastLoggedIn: '2020-04-01', disabled: true }
    ]
  });
});

describe('RegisteredUsers', () => {
  it('renders without crashing', async () => {
    const { findByText } = render(<RegisteredUsers />);
    await waitFor(() => {
      expect(findByText(/John Doe/)).toBeTruthy();
      expect(findByText(/Jane Smith/)).toBeTruthy();
    });
    expect(axios.get).toHaveBeenCalledTimes(1);
  });
});
