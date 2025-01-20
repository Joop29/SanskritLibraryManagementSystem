import React, { useEffect, useState } from 'react';
import BookCard from './BookCard.js';
import Sorting from './Sorting.js';
import Search from './Search.js';

const BrowseBooks = () => {
  const [books, setBooks] = useState([]);
  const [filteredBooks, setFilteredBooks] = useState([]);
  const [user] = useState(null); // Placeholder for user authentication; currently set to `null`.
  const userId = user?.id; // Optional chaining to get the userId if user exists.

  useEffect(() => {
    const fetchBooks = async () => {
      try {
        const response = await fetch('/api/books');

        if (!response.ok) {
          console.error("Network response was not ok:", response.status, response.statusText);
          throw new Error('Network response was not ok');
        }

        const contentType = response.headers.get("content-type");
        if (!contentType || !contentType.includes("application/json")) {
          throw new Error("Received non-JSON response");
        }

        const data = await response.json();
        console.log("Data received from API:", data); // Log to verify structure

        if (!Array.isArray(data)) {
          throw new Error('Expected data to be an array');
        }

        const formattedBooks = data.map(book => ({
          id: book._id,
          title: book.title || '',
          author: book.author || '',
          isbn: book.isbn || '',
          image: book.image || '',
          availableCopies: book.availableCopies || 0, // Include available copies
        }));

        setBooks(formattedBooks);
        setFilteredBooks(formattedBooks);
      } catch (error) {
      }
    };

    fetchBooks();
  }, []);

  // Function to handle sorting of the books.
  const sortBooks = (order) => {
    let sortedArray = [...filteredBooks]; 

    if (order === 'asc') {
      sortedArray.sort((a, b) => a.title.localeCompare(b.title)); // Sort A to Z.
    } else if (order === 'desc') {
      sortedArray.sort((a, b) => b.title.localeCompare(a.title)); // Sort Z to A.
    }

    setFilteredBooks(sortedArray);
  };

  // Function to filter books based on the search term (title, author, or ISBN).
  const filterBooks = (searchTerm) => {
    if (!searchTerm.trim()) {
      setFilteredBooks(books);
    } else {
      const search = searchTerm.trim().toLowerCase().replace(/-/g, '');
      const filteredArray = books.filter(book =>
        (book.title && book.title.toLowerCase().includes(search)) ||
        (book.author && book.author.toLowerCase().includes(search)) ||
        (book.isbn && book.isbn.replace(/-/g, '').toLowerCase().includes(search))
      );

      setFilteredBooks(filteredArray);
    }
  };

  const searchContainerStyle = {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
    padding: '20px',
  };

  const sortingContainerStyle = {
    display: 'flex',
    justifyContent: 'flex-end',
    paddingRight: '20px',
    backgroundColor: '#000',
    paddingBottom: '10px',
  };

  const pageStyle = {
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
    alignItems: 'flex-start',
    backgroundColor: '#000',
    padding: '20px',
    color: 'white',
  };

  const noBooksStyle = {
    textAlign: 'center',
    color: 'white',
    fontSize: '1.5rem',
  };

  return (
    <div>
      <div style={searchContainerStyle}>
        <Search filterBooks={filterBooks} />
      </div>

      <div style={sortingContainerStyle}>
        <Sorting sortBooks={sortBooks} />
      </div>

      <div style={pageStyle}>
        {filteredBooks.length > 0 ? (
          filteredBooks.map((book) => (
            <BookCard key={book.id} book={book} userId={userId} />
          ))
        ) : (
          <div style={noBooksStyle}>No books found</div>
        )}
      </div>
    </div>
  );
};

export default BrowseBooks;
