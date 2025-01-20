import { Schema as _Schema, model } from 'mongoose';
const Schema = _Schema;

const cartItemSchema = new Schema({
  isbn: { type: String, required: true },
  image: { type: String, required: true },
  title: { type: String, required: true },
  publication: { type: String, required: true },
  standard: { type: Number, required: true },
  description: { type: String, required: true },
  publicationYear: { type: String, required: false },
  dimensions: { type: String, required: false }
});

const cartSchema = new Schema({
  userEmail: { type: String, required: true },
  items: [cartItemSchema],
}, {
  timestamps: true,
  collection: 'carts'
});

const Cart = model('Cart', cartSchema);
export default Cart;
