import { Router } from 'express';
import Book from '../models/Book.js';
import { Types } from 'mongoose';

const router = Router();

router.get('/books', async (req, res) => {
  try {
    const { standard, title, author, availability } = req.query;
    const filter = {};

    if (standard) {
      filter.standard = parseInt(standard, 10);
    }

    if (title) {
      filter.title = new RegExp(title, 'i');
    }

    if (author) {
      filter.author = new RegExp(author, 'i');
    }

    if (availability === 'in-stock') {
      filter.availableCopies = { $gt: 0 };
    }

    const books = await Book.find(filter);
    res.json(books);
  } catch (error) {
    res.status(500).json({
      message: 'Failed to fetch books from the database',
      error: error.message,
    });
  }
});

router.get('/book/:bookId', async (req, res) => {
  try {
    const { bookId } = req.params;

    if (!Types.ObjectId.isValid(bookId)) {
      return res.status(400).send('Invalid book ID');
    }

    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).send('Book not found');
    }

    const relatedBooks = await Book.find({
      standard: book.standard,
      _id: { $ne: book._id },
    }).limit(5);

    res.json({
      ...book.toObject(),
      relatedBooks,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Error fetching book from the database',
      error: error.message,
    });
  }
});

router.post('/books', async (req, res) => {
  try {
    const { title, publication, standard, isbn, description, image, publicationYear, availableCopies } = req.body;

    if (!title || !publication || !standard || !isbn || !description || !image || availableCopies === undefined) {
      return res.status(400).json({ message: 'All required fields must be provided.' });
    }

    const newBook = new Book({
      title,
      publication,
      standard: parseInt(standard, 10),
      isbn,
      description,
      image,
      publicationYear,
      availableCopies: parseInt(availableCopies, 10),
    });

    await newBook.save();
    res.status(201).json(newBook);
  } catch (error) {
    res.status(500).json({
      message: 'Failed to add book to the database',
      error: error.message,
    });
  }
});

router.put('/books/:bookId', async (req, res) => {
  try {
    const { bookId } = req.params;

    if (!Types.ObjectId.isValid(bookId)) {
      return res.status(400).send('Invalid book ID');
    }

    const updateData = req.body;

    const updatedBook = await Book.findByIdAndUpdate(bookId, updateData, {
      new: true,
      runValidators: true,
    });

    if (!updatedBook) {
      return res.status(404).send('Book not found');
    }

    res.json(updatedBook);
  } catch (error) {
    res.status(500).json({
      message: 'Failed to update book in the database',
      error: error.message,
    });
  }
});

router.delete('/books/:bookId', async (req, res) => {
  try {
    const { bookId } = req.params;

    if (!Types.ObjectId.isValid(bookId)) {
      return res.status(400).send('Invalid book ID');
    }

    const deletedBook = await Book.findByIdAndDelete(bookId);

    if (!deletedBook) {
      return res.status(404).send('Book not found');
    }

    res.json({ message: 'Book deleted successfully', deletedBook });
  } catch (error) {
    res.status(500).json({
      message: 'Failed to delete book from the database',
      error: error.message,
    });
  }
});


export default router;
