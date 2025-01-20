import { Router } from 'express';
import Cart from '../models/Cart.js';  // Import the Cart model
import PendingOrder from '../models/PendingOrder.js';
import User from '../models/User.js';  // Import the User model to check for disabled status

const router = Router();

// Helper function to check if user is disabled
const checkIfUserIsDisabled = async (userEmail) => {
  const user = await User.findOne({ email: userEmail });
  if (!user) {
    throw new Error('User not found');
  }
  if (user.disabled) {
    throw new Error('Your account is disabled. Please contact support.');
  }
  return user;
};

// Route to add a book to the cart
router.post('/cart/add', async (req, res) => {
  const { title, isbn, image, publication, standard, description, publicationYear, userEmail } = req.body;

  try {
    // Check if the user is disabled
    await checkIfUserIsDisabled(userEmail);

    // Find the cart by the user's email
    let cart = await Cart.findOne({ userEmail });

    // If no cart exists, create a new one
    if (!cart) {
      cart = new Cart({ userEmail, items: [] });
    }

    // Check if the book is already in the cart
    const isBookInCart = cart.items.some(item => item.isbn === isbn);
    if (isBookInCart) {
      return res.status(400).json({ message: 'This book is already in your cart.' });
    }
    
    // Add the new book to the items array
    cart.items.push({ isbn, image, title, publication, standard, description, publicationYear });

    // Save the updated cart
    await cart.save();

    res.status(200).json({ message: 'Book added to cart successfully' });
  } catch (error) {
    console.error('Error adding book to cart:', error);
    res.status(error.message === 'User not found' ? 404 : 400).json({ message: error.message });
  }
});


// Route to fetch cart by userEmail
router.get('/cart/:userEmail', async (req, res) => {
  const { userEmail } = req.params;

  try {
    const user = await User.findOne({ email: decodeURIComponent(userEmail) });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.disabled) {
      return res.status(400).json({ message: 'Your account is disabled. Please contact support.' });
    }

    // Fetch the user's cart
    const cart = await Cart.findOne({ userEmail });

    if (!cart) {
      return res.status(404).json({ message: 'Cart not found for this user.' });
    }

    res.status(200).json(cart);  // Return the cart details
  } catch (error) {
    console.error('Error fetching cart by email:', error);
    res.status(500).json({ message: 'Error fetching cart', error: error.message });
  }
});


// Route to fetch cart by cart ID
router.get('/cart/id/:cartId', async (req, res) => {
  const { cartId } = req.params;

  try {
    console.log('Fetching cart with ID:', cartId);  // Debugging

    // Fetch the cart by its ID from the "carts" collection
    const cart = await Cart.findById(cartId);

    // Check if cart exists
    if (!cart) {
      return res.status(404).json({ message: 'Cart not found' });
    }

    console.log('Cart fetched from database:', cart);  // Debugging

    res.status(200).json(cart);  // Return the cart details
  } catch (error) {
    console.error('Error fetching cart by ID:', error.message);
    res.status(500).json({ message: 'Error fetching cart by ID', error: error.message });
  }
});

// Route to remove a book from the cart
router.post('/cart/remove', async (req, res) => {
  const { userEmail, isbn } = req.body;

  try {
    // Check if the user is disabled
    await checkIfUserIsDisabled(userEmail);

    // Find the cart by the user's email
    let cart = await Cart.findOne({ userEmail });

    if (!cart) {
      return res.status(404).json({ message: 'Cart not found for this user.' });
    }

    // Filter out the item to be removed using the isbn
    cart.items = cart.items.filter((item) => item.isbn !== isbn);
    
    // Save the updated cart
    await cart.save();

    res.status(200).json({ message: 'Item removed from cart successfully' });
  } catch (error) {
    console.error('Error removing item from cart:', error);
    res.status(error.message === 'User not found' ? 404 : 400).json({ message: error.message });
  }
});

// Route to fetch pending orders for a user
router.get('/pending-orders/:userEmail', async (req, res) => {
  const { userEmail } = req.params;

  try {
    const decodedEmail = decodeURIComponent(userEmail);

    // Check if the user is disabled
    await checkIfUserIsDisabled(decodedEmail);

    // Fetch pending orders for the user
    const pendingOrders = await PendingOrder.find({
      userEmail: decodedEmail,
      status: { $in: ['Pending Pickup', 'Scheduled Pickup', 'Picked Up'] },
    }).select('items status'); // Fetch only relevant fields

    if (!pendingOrders || pendingOrders.length === 0) {
      return res.status(404).json([]);
    }

    res.status(200).json(pendingOrders);
  } catch (error) {
    console.error('Error fetching pending orders:', error);
    res.status(500).json({ message: 'Error fetching pending orders', error: error.message });
  }
});

export default router;
