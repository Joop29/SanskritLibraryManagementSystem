import React from 'react';
import { render, waitFor } from '@testing-library/react';
import CancelledOrders from '../CancelledOrders'; // Adjust the import path as necessary

// Mocking the global fetch
global.fetch = jest.fn();

beforeEach(() => {
  fetch.mockClear();
});

describe('CancelledOrders', () => {
  it('renders successfully fetched orders', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve([
        { _id: '1', items: [{ title: 'Book One' }], customerDetails: { firstName: 'John', lastName: 'Doe' }, userEmail: 'john@example.com', orderDate: '2021-01-01' }
      ])
    });
    const { findByText } = render(<CancelledOrders />);
    expect(await findByText('Cancelled Orders')).toBeInTheDocument();
    expect(await findByText('Book One')).toBeInTheDocument();
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('displays an error when the fetch fails', async () => {
    fetch.mockResolvedValueOnce({
      ok: false, // Indicates the response was not successful
      json: () => Promise.resolve(), // Simulate an empty or malformed JSON response
      status: 500,
      statusText: 'Internal Server Error'
    });
  
    const { findByText } = render(<CancelledOrders />);
    
    // Correctly wait for the element to appear
    const errorMsg = await findByText(/Error: HTTP error! status: 500/);
    expect(errorMsg).toBeInTheDocument();
  });
});