import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter as Router } from 'react-router-dom';
import PersonalInfo from '../PersonalInfo';

beforeAll(() => {
  // Mock window.alert to prevent "not implemented" errors
  jest.spyOn(window, 'alert').mockImplementation(() => {});
});

describe('PersonalInfo Component', () => {
  beforeEach(() => {
    // Mock localStorage
    localStorage.setItem(
      'user',
      JSON.stringify({ email: 'testuser@example.com', name: 'Test User' })
    );

    // Mock fetch for user data
    global.fetch = jest.fn((url) => {
      if (url.includes('/getUserData')) {
        return Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve({
              _id: 'user123',
              name: 'Test User',
              email: 'testuser@example.com',
              profileImage: 'https://via.placeholder.com/150',
              newEmailVerified: true,
            }),
        });
      }

      if (url.includes('/updateUserData')) {
        return Promise.resolve({ ok: true, json: () => Promise.resolve({}) });
      }

      return Promise.reject(new Error('Invalid URL'));
    });
  });

  afterEach(() => {
    localStorage.clear();
    jest.resetAllMocks();
  });

  it('renders PersonalInfo component and displays user data', async () => {
    render(
      <Router>
        <PersonalInfo />
      </Router>
    );

    // Wait for user data to load
    await waitFor(() => {
      expect(screen.getByText(/Personal Info/i)).toBeInTheDocument();
      expect(screen.getByText('Test User')).toBeInTheDocument();
      expect(screen.getByText('testuser@example.com')).toBeInTheDocument();
    });
  });

  it('allows user to edit their name and email', async () => {
    render(
      <Router>
        <PersonalInfo />
      </Router>
    );

    await waitFor(() => screen.getByText('Edit'));
    fireEvent.click(screen.getByText('Edit'));

    const nameInput = screen.getByDisplayValue('Test User');
    fireEvent.change(nameInput, { target: { value: 'Updated User' } });

    const emailInput = screen.getByDisplayValue('testuser@example.com');
    fireEvent.change(emailInput, { target: { value: 'updateduser@example.com' } });

    fireEvent.click(screen.getByText('Save'));

    await waitFor(() =>
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/updateUserData'),
        expect.any(Object)
      )
    );
  });
});  