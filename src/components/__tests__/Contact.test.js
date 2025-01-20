import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import Contact from '../Contact';
import { I18nextProvider } from 'react-i18next';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const mockI18n = i18n.createInstance();
mockI18n.use(initReactI18next).init({
  lng: 'en',
  resources: {
    en: {
      translation: {
        contact_us: 'Contact Us',
        contact_description: 'If you have any questions or feedback, please feel free to reach out to us.',
        name_label: 'Name:',
        email_label: 'Email:',
        message_label: 'Message:',
        send_button: 'Send',
        message_sent_successfully: 'Message sent successfully!',
        message_send_failed: 'Failed to send message',
      },
    },
  },
});

global.fetch = jest.fn(); // Mock the global fetch function

describe('Contact Component', () => {
  const renderWithProviders = (ui) => {
    return render(<I18nextProvider i18n={mockI18n}>{ui}</I18nextProvider>);
  };

  it('renders the contact form correctly', () => {
    renderWithProviders(<Contact />);

    expect(screen.getByText('Contact Us')).toBeInTheDocument();
    expect(screen.getByLabelText('Name:')).toBeInTheDocument();
    expect(screen.getByLabelText('Email:')).toBeInTheDocument();
    expect(screen.getByLabelText('Message:')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Send' })).toBeInTheDocument();
  });

  it('submits the form and shows success message on valid submission', async () => {
    // Mock successful response
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ message: 'Message sent successfully!' }),
    });

    renderWithProviders(<Contact />);

    // Fill out the form
    fireEvent.change(screen.getByLabelText('Name:'), { target: { value: 'John Doe' } });
    fireEvent.change(screen.getByLabelText('Email:'), { target: { value: 'johndoe@example.com' } });
    fireEvent.change(screen.getByLabelText('Message:'), { target: { value: 'Hello, this is a test message.' } });

    // Submit the form
    fireEvent.click(screen.getByRole('button', { name: 'Send' }));

    // Check for success message
    await waitFor(() => expect(screen.getByText('Message sent successfully!')).toBeInTheDocument());
  });

  it('shows error message on failed submission', async () => {
    // Mock failed response
    fetch.mockResolvedValueOnce({
      ok: false,
      json: async () => ({ message: 'Failed to send message' }),
    });

    renderWithProviders(<Contact />);

    // Fill out the form
    fireEvent.change(screen.getByLabelText('Name:'), { target: { value: 'John Doe' } });
    fireEvent.change(screen.getByLabelText('Email:'), { target: { value: 'johndoe@example.com' } });
    fireEvent.change(screen.getByLabelText('Message:'), { target: { value: 'Hello, this is a test message.' } });

    // Submit the form
    fireEvent.click(screen.getByRole('button', { name: 'Send' }));

    // Check for error message
    await waitFor(() => expect(screen.getByText('Failed to send message')).toBeInTheDocument());
  });
});
