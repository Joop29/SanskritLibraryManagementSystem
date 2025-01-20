import React from 'react';
import { render } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import AdminDashboard from '../AdminDashboard';  // Adjust the import path according to your project structure.

// Mocking axios directly in the test file
jest.mock('axios', () => ({
  get: jest.fn(() => Promise.resolve({ data: {} })),
  post: jest.fn(() => Promise.resolve({ data: {} }))
}));

// Mock useParams to prevent it from returning undefined and breaking the component
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useParams: () => ({
    userId: '123'  // Providing a mock userId
  }),
  useNavigate: () => jest.fn()  // Mocking navigate function
}));

describe('AdminDashboard', () => {
  test('renders without crashing', () => {
    render(
      <BrowserRouter>
        <AdminDashboard />
      </BrowserRouter>
    );
  });
});
