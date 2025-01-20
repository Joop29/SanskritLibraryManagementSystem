import React, { useEffect, useState } from 'react';
import axios from 'axios';

const AddBook = () => {
  const [books, setBooks] = useState([]);
  const [newBook, setNewBook] = useState({
    title: '',
    publication: '',
    standard: '',
    isbn: '',
    description: '',
    image: '',
    publicationYear: '',
    availableCopies: '', // New field for the number of books available
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [formError, setFormError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [touchedFields, setTouchedFields] = useState({});
  const [isFormValid, setIsFormValid] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');

  useEffect(() => {
    const fetchBooks = async () => {
      try {
        const response = await axios.get('/api/admin/books');
        setBooks(response.data);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching books:', err);
        setError('Failed to load books');
        setLoading(false);
      }
    };

    fetchBooks();
  }, []);

  // Validate form fields whenever values change
  useEffect(() => {
    const validateForm = () => {
      const errors = {};
      const {
        title,
        publication,
        standard,
        isbn,
        description,
        image,
        publicationYear,
        availableCopies,
      } = newBook;

      if (!title && touchedFields.title) errors.title = 'Title is required';
      if (!publication && touchedFields.publication) errors.publication = 'Publication is required';
      if (!standard && touchedFields.standard) {
        errors.standard = 'Standard is required';
      } else if (touchedFields.standard && parseInt(standard) < 1) {
        errors.standard = 'Standard must be a positive integer';
      }
      if (!isbn && touchedFields.isbn) {
        errors.isbn = 'ISBN is required';
      } else if (isbn && touchedFields.isbn && isbn.length !== 13) {
        errors.isbn = 'Please enter a valid ISBN with 13 digits';
      }
      if (!description && touchedFields.description) errors.description = 'Description is required';
      if (!image && touchedFields.image && !imageFile) {
        errors.image = 'Image URL or file is required';
      } else if (
        touchedFields.image &&
        image &&
        !/^https?:\/\/.+\.(jpg|jpeg|png|gif)$/.test(image)
      ) {
        errors.image = 'Image URL must be a valid URL ending with .jpg, .jpeg, .png, or .gif';
      }
      if (publicationYear && touchedFields.publicationYear && isNaN(publicationYear)) {
        errors.publicationYear = 'Publication Year must be a valid year';
      }
      if (!availableCopies && touchedFields.availableCopies) {
        errors.availableCopies = 'Available Copies is required';
      } else if (
        touchedFields.availableCopies &&
        (isNaN(availableCopies) || parseInt(availableCopies) < 0)
      ) {
        errors.availableCopies = 'Available Copies must be a positive number';
      }

      setFieldErrors(errors);
      return Object.keys(errors).length === 0;
    };

    setIsFormValid(validateForm());
  }, [newBook, touchedFields, imageFile]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    // Input restrictions
    if (['standard', 'isbn', 'publicationYear', 'availableCopies'].includes(name) && !/^\d*$/.test(value)) {
      // Only allow numeric values for standard, isbn, publication year, and available copies
      return;
    }

    setNewBook({ ...newBook, [name]: value });

    // Remove specific error message as the user types
    if (fieldErrors[name]) {
      setFieldErrors({ ...fieldErrors, [name]: null });
    }
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    setTouchedFields({ ...touchedFields, [name]: true });
  };

  const handleImageFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const resetForm = () => {
    setNewBook({
      title: '',
      publication: '',
      standard: '',
      isbn: '',
      description: '',
      image: '',
      publicationYear: '',
      availableCopies: '', // Reset availableCopies
    });
    setFormError(null);
    setFieldErrors({});
    setTouchedFields({});
    setImageFile(null);
    setImagePreview('');
    setIsModalOpen(false);
  };

  const handleAddBook = async () => {
    // Validate required fields
    const requiredFields = [
      'title',
      'publication',
      'standard',
      'isbn',
      'description',
      'availableCopies',
    ];
    const errors = {};
  
    requiredFields.forEach((field) => {
      if (!newBook[field]) {
        errors[field] = `${field.charAt(0).toUpperCase() + field.slice(1)} is required`;
      }
    });
  
    setFieldErrors(errors);
    setTouchedFields(requiredFields.reduce((acc, field) => ({ ...acc, [field]: true }), {}));
  
    if (Object.keys(errors).length > 0) {
      setFormError('Please fill in all required fields.');
      return;
    }
  
    try {
      const formData = new FormData();
      formData.append('title', newBook.title);
      formData.append('publication', newBook.publication);
      formData.append('standard', newBook.standard);
      formData.append('isbn', newBook.isbn);
      formData.append('description', newBook.description);
      formData.append('publicationYear', newBook.publicationYear || '');
      formData.append('availableCopies', newBook.availableCopies);
  
      // Add image file or URL to the form data
      if (imageFile) {
        formData.append('image', imageFile); // File
      } else if (newBook.image) {
        formData.append('imageUrl', newBook.image); // URL
      }
  
      console.log([...formData]); // Debug: Check form data
  
      // Send POST request to the server
      const response = await axios.post('/api/admin/books', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
  
      // Update state with the newly added book
      setBooks([...books, response.data]);
  
      // Reset the form
      resetForm();
    } catch (err) {
      console.error('Error adding book:', err);
      setFormError(err.response?.data?.message || 'Failed to add book. Please try again.');
    }
  };
  

  const handleDeleteBook = async (id) => {
    try {
      await axios.delete(`/api/admin/books/${id}`);
      setBooks(books.filter((book) => book._id !== id));
    } catch (err) {
      console.error('Error deleting book:', err);
      setError('Failed to delete book');
    }
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div>{error}</div>;

  return (
    <div style={styles.container}>
      <h2>Books</h2>
      <button style={styles.addButton} onClick={() => setIsModalOpen(true)}>
        Add Book
      </button>

      <div style={styles.bookList}>
        {books.map((book) => (
          <div key={book._id} style={styles.bookCard}>
            <img src={book.image} alt={book.title} style={styles.bookImage} />
            <h4>{book.title}</h4>
            <br />
            <p>
              <strong>Publication:</strong> {book.publication}
            </p>
            <br />
            <p>
              <strong>Standard:</strong> {book.standard}
            </p>
            <br />
            <p>
              <strong>ISBN:</strong> {book.isbn}
            </p>
            <br />
            <p>
              <strong>Description:</strong> {book.description}
            </p>
            <br />
            <p>
              <strong>Publication Year:</strong> {book.publicationYear}
            </p>
            <br />
            <p>
              <strong>Available Copies:</strong> {book.availableCopies}
            </p>
            <br />
            <button onClick={() => handleDeleteBook(book._id)} style={styles.deleteButton}>
              Delete Book
            </button>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <h3>Add a New Book</h3>
            <button style={styles.closeButton} onClick={() => setIsModalOpen(false)}>
              ✕
            </button>
            <div style={styles.form}>
              {['title', 'publication', 'standard', 'isbn', 'description', 'publicationYear', 'availableCopies'].map(
                (field) => (
                  <div key={field} style={styles.fieldContainer}>
                    <label style={styles.label}>
                      {field.charAt(0).toUpperCase() + field.slice(1)}
                    </label>
                    <input
                      type={
                        field === 'standard' ||
                        field === 'isbn' ||
                        field === 'publicationYear' ||
                        field === 'availableCopies'
                          ? 'text'
                          : 'text'
                      }
                      name={field}
                      placeholder={`Enter ${field}`}
                      value={newBook[field]}
                      onChange={handleInputChange}
                      onBlur={handleBlur}
                      style={styles.input}
                    />
                    {fieldErrors[field] && <p style={styles.fieldError}>{fieldErrors[field]}</p>}
                  </div>
                )
              )}

              <div style={styles.fieldContainer}>
                <label style={styles.label}>Image URL or Upload</label>
                <input
                  type="text"
                  name="image"
                  placeholder="Enter image URL"
                  value={newBook.image}
                  onChange={handleInputChange}
                  onBlur={handleBlur}
                  style={styles.input}
                />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageFileChange}
                  style={styles.input}
                />
                {fieldErrors.image && <p style={styles.fieldError}>{fieldErrors.image}</p>}
              </div>

              <button onClick={handleAddBook} style={styles.submitButton} disabled={!isFormValid}>
                Add Book
              </button>
              {formError && <p style={styles.error}>{formError}</p>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const styles = {
  container: {
    maxWidth: '1000px',
    margin: '0 auto',
    padding: '20px',
    fontFamily: 'Arial, sans-serif',
  },
  addButton: {
    backgroundColor: '#28a745',
    color: 'white',
    padding: '10px 20px',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
    fontWeight: 'bold',
    fontSize: '16px',
    marginBottom: '20px',
  },
  bookList: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '20px',
    marginBottom: '20px',
  },
  bookCard: {
    width: '250px',
    padding: '20px',
    border: '1px solid #ddd',
    borderRadius: '8px',
    backgroundColor: '#f9f9f9',
    textAlign: 'center',
    boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)',
  },
  bookImage: {
    width: '100%',
    height: '350px',
    objectFit: 'cover',
    borderRadius: '5px',
    marginBottom: '10px',
  },
  deleteButton: {
    backgroundColor: '#dc3545',
    color: 'white',
    border: 'none',
    padding: '8px 12px',
    borderRadius: '5px',
    cursor: 'pointer',
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
  modal: {
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '8px',
    width: '400px',
    boxShadow: '0 5px 15px rgba(0, 0, 0, 0.3)',
    position: 'relative',
  },
  closeButton: {
    position: 'absolute',
    top: '10px',
    right: '10px',
    background: 'none',
    border: 'none',
    fontSize: '20px',
    cursor: 'pointer',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '15px',
  },
  fieldContainer: {
    display: 'flex',
    flexDirection: 'column',
  },
  label: {
    fontWeight: 'bold',
    marginBottom: '5px',
  },
  input: {
    padding: '10px',
    borderRadius: '5px',
    border: '1px solid #ddd',
    fontSize: '16px',
  },
  submitButton: {
    backgroundColor: '#007BFF',
    color: 'white',
    padding: '10px',
    borderRadius: '5px',
    border: 'none',
    cursor: 'pointer',
    fontWeight: 'bold',
    fontSize: '16px',
  },
  error: {
    color: 'red',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  fieldError: {
    color: 'red',
    fontSize: '12px',
  },
  imagePreview: {
    width: '100px',
    height: '300px',
    marginTop: '10px',
    borderRadius: '5px',
  },
};

export default AddBook;