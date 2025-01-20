import React from 'react';
import { render } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import ScheduleReturn from '../ScheduleReturn'; // Adjust the path as necessary

// Mock the necessary modules
jest.mock('axios', () => ({
  get: jest.fn(() => Promise.resolve({ data: { locations: [], status: 'Scheduled Return' } })),
  post: jest.fn(() => Promise.resolve())
}));

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
  useParams: () => ({ id: '123' }), // Example parameter
}));

// We must also mock the local storage to not interfere with the component
const mockLocalStorage = (() => {
  let store = {};
  return {
    getItem: jest.fn((key) => store[key] || null),
    setItem: jest.fn((key, value) => {
      store[key] = value.toString();
    }),
    clear: jest.fn(() => {
      store = {};
    }),
    removeItem: jest.fn((key) => {
      delete store[key];
    }),
    store
  };
})();

Object.defineProperty(window, 'localStorage', { value: mockLocalStorage });
Object.defineProperty(window, 'URLSearchParams', { value: URLSearchParams });

describe('ScheduleReturn', () => {
    beforeAll(() => {
      jest.spyOn(console, 'error').mockImplementation((msg) => {
        if (msg.includes('<button> cannot appear as a descendant of <button>')) {
          // Suppress this specific warning
          return;
        }
        console.error(msg); // Allow other error messages
      });
    });
  
    afterAll(() => {
      jest.restoreAllMocks(); // Restore the original behavior
    });
  
    it('renders without crashing', () => {
      window.localStorage.setItem('user', JSON.stringify({ email: 'test@example.com' }));
      render(
        <BrowserRouter>
          <ScheduleReturn />
        </BrowserRouter>
      );
    });
  });
  