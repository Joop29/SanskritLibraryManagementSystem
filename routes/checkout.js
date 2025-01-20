import { Router } from 'express';
import Cart from '../models/Cart.js';
import PendingOrder from '../models/PendingOrder.js';
import Book from '../models/Book.js';
import nodemailer from 'nodemailer';

const router = Router();

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

router.post('/checkout', async (req, res) => {
  const { email, firstName, lastName, phoneNumber } = req.body;

  try {
    const cart = await Cart.findOne({ userEmail: email });
    if (!cart || cart.items.length === 0) {
      return res.status(404).json({ error: 'No cart items found.' });
    }

    const booksToDecrement = []; // To store books whose availableCopies will be decremented

    for (const item of cart.items) {
      // Fetch book details by ISBN
      const book = await Book.findOne({ isbn: item.isbn });
      if (!book) {
        return res.status(404).json({ error: `Book "${item.title}" not found.` });
      }
      if (book.availableCopies <= 0) {
        return res.status(400).json({ error: `Book "${book.title}" is out of stock.` });
      }

      // Decrease the availableCopies by 1
      booksToDecrement.push(book._id); // Store the book ID for later decrement
    }

    // Decrement availableCopies in a batch
    await Book.updateMany(
      { _id: { $in: booksToDecrement } },
      { $inc: { availableCopies: -1 } }
    );

    // Create a pending order with cart items
    const pendingOrder = new PendingOrder({
      cartId: cart._id,
      userEmail: email,
      items: cart.items,
      customerDetails: { firstName, lastName, phoneNumber },
      orderDate: new Date(),
      status: 'Pending Pickup',
    });

    await pendingOrder.save();
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const pickupSchedulerLink = `${baseUrl}/book-pickup?id=${pendingOrder._id}`;

    const itemsHtml = cart.items
      .map(
        (item) =>
          `<li>${item.title} - <img src="${item.image}" alt="${item.title}" style="width:100px;"></li>`
      )
      .join('');

    const emailHtml = `
      <h3>Thank you for your order!</h3>
      <p>Your order has been received. Here is a summary of your order:</p>
      <h1>Order Summary</h1>
      <p>Name: ${firstName} ${lastName}</p>
      <p>Email: ${email}</p>
      <p>Phone Number: ${phoneNumber}</p>
      <ul>${itemsHtml}</ul>
      <p>Thank you for your purchase!</p>
      <h3>Schedule Your Book Pickup</h3>
      <p>Your order is ready for pickup. Please schedule a time and location to pick up all the books in your order.</p>
      <a href="${pickupSchedulerLink}" style="display: inline-block; padding: 10px 20px; background-color: #007bff; color: white; text-decoration: none;">Schedule Pickup</a>
      <p>If you have any questions, feel free to contact us.</p>
    `;

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Your Order Summary',
      html: emailHtml,
    });
    cart.items = [];
    await cart.save();

    res.status(200).json({ message: 'Order placed successfully. Confirmation and pickup emails sent.' });
  } catch (error) {
    console.error('Error during checkout:', error);
    res.status(500).json({ error: 'Failed to process checkout.' });
  }
});

export default router;
