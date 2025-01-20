import React from 'react';
import { render } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import BookPickup from '../BookPickup';

jest.mock('axios', () => ({
    get: jest.fn(),
    post: jest.fn()
  }));

describe('BookPickup Component', () => {
  let originalConsoleError;

  beforeEach(() => {
    originalConsoleError = console.error;

    console.error = (message, ...args) => {
      if (/validateDOMNesting/.test(message)) {
        return;
      }

      originalConsoleError(message, ...args);
    };
  });

  afterEach(() => {
    // Restore the original console.error after each test
    console.error = originalConsoleError;
  });

  test('renders without crashing', () => {
    render(
      <BrowserRouter>
        <BookPickup />
      </BrowserRouter>
    );
  });
});
