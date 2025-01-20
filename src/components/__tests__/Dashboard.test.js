import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import Dashboard from '../Dashboard';
import '@testing-library/jest-dom';

jest.mock('react-router-dom', () => {
  const originalModule = jest.requireActual('react-router-dom');
  return {
    ...originalModule,
    useParams: () => ({
      userId: '123',
    }),
    useNavigate: () => jest.fn(),
  };
});

beforeEach(() => {
  jest.clearAllMocks();

  global.fetch = jest.fn((url) => {
    if (url.includes('/api/dashboard/123')) {
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve({
          user: { name: 'Test User', disabled: false },
          pastOrders: [],
          readyForPickup: [],
          pendingPickup: [],
        }),
      });
    }
    return Promise.resolve({
      ok: false,
      status: 500,
      json: () => Promise.resolve({}),
    });
  });
});

describe('Dashboard', () => {
  const setup = () => {
    render(
      <MemoryRouter initialEntries={[`/dashboard/123`]}>
        <Routes>
          <Route path="/dashboard/:userId/*" element={<Dashboard />} />
        </Routes>
      </MemoryRouter>
    );
  };

  it('renders without crashing', async () => {
    setup();
    await waitFor(() => {
      expect(screen.getByText(/loading.../i)).toBeInTheDocument();
    });
  });

  it('displays error when there is an issue fetching data', async () => {
    global.fetch.mockImplementationOnce(() =>
      Promise.resolve({
        ok: false,
        status: 500,
        json: () => Promise.resolve({}),
      })
    );

    setup();
    await waitFor(() => {
      expect(screen.getByText(/error:/i)).toBeInTheDocument();
    });
  });

  it('shows dashboard content after loading data', async () => {
    setup();
    await waitFor(() => {
      expect(screen.getByText(/dashboard/i)).toBeInTheDocument();
    });
  });
});
