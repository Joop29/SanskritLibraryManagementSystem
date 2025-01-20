import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import './BookDetail.css';

const BookDetails = () => {
  const { bookId } = useParams();
  const [book, setBook] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const { t } = useTranslation();
  const [isLoggedIn] = useState(!!localStorage.getItem('user'));
  const [isBookInCart, setIsBookInCart] = useState(false);
  const [isBookInPendingOrder, setIsBookInPendingOrder] = useState(false);

  useEffect(() => {
    const fetchBookDetails = async () => {
      setIsLoading(true);
      try {
        const response = await axios.get(`/api/book/${bookId}`);
        setBook(response.data);

        if (isLoggedIn) {
          const user = JSON.parse(localStorage.getItem('user'));

          // Check if the book is already in the cart
          const cartResponse = await axios.get(`/api/cart/${encodeURIComponent(user.email)}`);
          const isBookAddedToCart = cartResponse.data.items.some(item => item.isbn === response.data.isbn);
          setIsBookInCart(isBookAddedToCart);

          // Check if the book is already in a pending order
          const pendingOrderResponse = await axios.get(`/api/pending-orders/${encodeURIComponent(user.email)}`);
          const isBookPending = pendingOrderResponse.data.some(order =>
            order.items.some(item => item.isbn === response.data.isbn) &&
            ['Pending Pickup', 'Scheduled Pickup', 'Picked Up'].includes(order.status)
          );
          setIsBookInPendingOrder(isBookPending);
        }

        setIsLoading(false);
      } catch (error) {
        setIsLoading(false);
      }
    };

    fetchBookDetails();
  }, [bookId, isLoggedIn]);

  const addToCart = async () => {
    if (!isLoggedIn) {
      alert(t('login_to_add_to_cart'));
      return;
    }

    const user = JSON.parse(localStorage.getItem('user'));

    // Check if the user's account is disabled
    if (user.disabled) {
      alert(t('account_disabled_message'));
      return;
    }

    //also if the the role is amdin they can not use the add to cart feature
    if (user.role === 'admin') {
      alert('Please login as a user to add books to cart');
      return;
    }

    if (isBookInCart) {
      alert(t('book_already_in_cart'));
      return;
    }

    if (isBookInPendingOrder) {
      alert(t('book_already_ordered'));
      return;
    }

    const userEmail = user.email;

    try {
      const response = await axios.post(`/api/cart/add`, {
        title: book?.title,
        isbn: book.isbn,
        image: book?.image,
        publication: book?.publication,
        standard: book?.standard,
        description: book?.description,
        publicationYear: book?.publicationYear,
        userEmail,
      });
      if (response.status === 200) {
        alert(t('book_added_to_cart'));
        setIsBookInCart(true);
      } else {
        alert(t('error_adding_to_cart'));
      }
    } catch (error) {
      alert(t('error_adding_to_cart'));
    }
  };

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (!book) {
    return <div>{t('book_not_found')}</div>;
  }

  return (
    <div className="book-detail">
      <div className="header">
        <h1>{t('book_preview')}</h1>
      </div>
      <div className="book-content">
        <div className="book-image">
          <img src={book?.image} alt={t('title_not_available')} />
        </div>
        <div className="book-info">
          <div className="book-text">
            <h1>{book?.title || t('title_not_available')}</h1>
            <p><strong>{t('publication')}:</strong> {book.publication}</p>
            <p><strong>{t('isbn')}:</strong> {book.isbn}</p>
            <p><strong>{t('publicationYear')}:</strong> {book.publicationYear || t('na')}</p>
            <p><strong>{t('description')}:</strong> {book.description}</p>
            <p><strong>{t('standard')}:</strong> {book.standard}</p>
          </div>
          {book.availableCopies > 0 ? null : (
            <div className="out-of-stock">{t('out_of_stock')}</div>
          )}
          {book.availableCopies > 0 && (
            <button className="add-to-cart-button" onClick={addToCart}>
              {t('add_to_cart')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default BookDetails;
