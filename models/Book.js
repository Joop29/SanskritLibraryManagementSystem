import { Schema, model } from 'mongoose';

const bookSchema = new Schema({
  title: { type: String, required: true },
  publication: { type: String, required: true },
  standard: { type: Number, required: true },
  isbn: { type: String, required: true },
  description: { type: String, required: true },
  image: { type: String, required: true },
  publicationYear: { type: String, required: false },
  availableCopies: { type: Number, required: true, min: 0 }
});

const Book = model('Book', bookSchema);

export default Book;
