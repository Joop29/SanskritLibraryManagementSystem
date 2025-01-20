import React from 'react';
import { render, screen } from '@testing-library/react';
import FAQSection from '../FAQSection';
import { useTranslation } from 'react-i18next';

// Mock the useTranslation hook
jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: key => key  // Just return the key as the translated value
  }),
}));

describe('FAQSection Component', () => {
  test('renders FAQ section with questions and answers', () => {
    render(<FAQSection />);

    // Check if the FAQ title is rendered
    expect(screen.getByText('faq_title')).toBeInTheDocument();

    // Check if the questions are rendered
    expect(screen.getByText('faq_how_to_borrow_books')).toBeInTheDocument();
    expect(screen.getByText('faq_miss_return_date')).toBeInTheDocument();
    expect(screen.getByText('faq_reserve_book')).toBeInTheDocument();
    expect(screen.getByText('faq_borrowing_period')).toBeInTheDocument();
    expect(screen.getByText('faq_download_offline')).toBeInTheDocument();
    expect(screen.getByText('faq_search_books')).toBeInTheDocument();

    // Check if the answers are also rendered
    expect(screen.getByText('faq_borrow_books_answer_short')).toBeInTheDocument();
    expect(screen.getByText('faq_miss_return_date_answer_short')).toBeInTheDocument();
    expect(screen.getByText('faq_reserve_book_answer_short')).toBeInTheDocument();
    expect(screen.getByText('faq_borrowing_period_answer_short')).toBeInTheDocument();
    expect(screen.getByText('faq_download_offline_answer_short')).toBeInTheDocument();
    expect(screen.getByText('faq_search_books_answer_short')).toBeInTheDocument();
  });
});
