import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import PickupOrders from '../PickupOrders'; // Import your PickupOrders component

beforeAll(() => {
  global.alert = jest.fn();  // Mock the alert function
});

afterAll(() => {
  global.alert.mockRestore();  // Restore the original alert function
});

describe('PickupOrders Component', () => {
  test('renders without crashing', () => {
    render(
      <MemoryRouter>
        <PickupOrders />
      </MemoryRouter>
    );

    // Check if any part of the component renders (example: a placeholder text)
    expect(screen.getByText(/Loading.../i)).toBeInTheDocument(); // or any basic text
  });
});
