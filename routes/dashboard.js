import { Router } from 'express';
import User from '../models/User.js';
import PendingOrder from '../models/PendingOrder.js';
import Cart from '../models/Cart.js'; // Import Cart model
import Book from '../models/Book.js'; // Import Book model
import nodemailer from 'nodemailer';
import mongoose from 'mongoose';

const router = Router();

// Set up your nodemailer transporter (ensure credentials are correct)
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

router.get('/delete-account', async (req, res) => {
  let { userId } = req.query;

  console.log('Raw userId from query:', userId);

  // Step 1: Check if userId exists
  if (!userId) {
    console.error('No userId provided in query parameters.');
    return res.status(400).json({ error: 'User ID is required' });
  }

  // Step 2: Decode and trim userId
  userId = decodeURIComponent(userId).trim();
  console.log('Processed userId (decoded and trimmed):', userId);

  // Step 3: Validate userId as a valid MongoDB ObjectId
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    console.error('Invalid user ID format:', userId);
    return res.status(400).json({ error: 'Invalid user ID' });
  }

  try {
    // Step 4: Find the user by ID
    const user = await User.findById(userId);
    if (!user) {
      console.error('User not found for ID:', userId);
      return res.status(404).json({ error: 'User not found' });
    }

    // Step 5: Delete all related entries using the user's email
    const userEmail = user.email;
    console.log(`Deleting all data for user email: ${userEmail}`);

    const userDeletion = User.findByIdAndDelete(userId);
    const cartDeletion = Cart.deleteMany({ userEmail });
    const pendingOrderDeletion = PendingOrder.deleteMany({ userEmail });

    // Execute all deletions concurrently
    await Promise.all([userDeletion, cartDeletion, pendingOrderDeletion]);

    console.log(`User with email ${userEmail} and all related data deleted successfully.`);

    // Clear token cookie (if applicable)
    res.clearCookie('token'); // Replace 'token' with your cookie name if using cookies.

    res.status(200).json({ message: 'Account and all related data deleted successfully. User logged out.' });
  } catch (error) {
    console.error('Error in delete-account route:', error.message);
    res.status(500).json({ error: 'Failed to delete account and related data' });
  }
});

// Function to send a cancellation confirmation email
const sendCancellationEmail = async (order) => {
  const itemsHtml = order.items
    .map(
      (item) => `<li>${item.title} - <img src="${item.image}" alt="${item.title}" style="width:100px;"></li>`
    )
    .join('');

  const orderSummaryHtml = `
    <h3>Order Summary</h3>
    <p>Name: ${order.customerDetails.firstName} ${order.customerDetails.lastName}</p>
    <p>Email: ${order.userEmail}</p>
    <p>Phone Number: ${order.customerDetails.phoneNumber}</p>
    <ul>${itemsHtml}</ul>
  `;

  const emailSubject = 'Your Order Has Been Cancelled';
  const emailBody = `
  <div style="font-family: Arial, sans-serif; background-color: #f9f9f9; padding: 20px; border-radius: 8px; max-width: 600px; margin: 0 auto; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
    <!-- Header Section -->
    <div style="text-align: center; padding-bottom: 20px; border-bottom: 1px solid #e0e0e0;">
      <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/6/6d/SamskritBharati_Nehal.jpg/800px-SamskritBharati_Nehal.jpg" alt="Samskrita Bharati Logo" style="max-width: 150px; margin-bottom: 10px;" />
      <h1 style="font-size: 24px; color: #4CAF50; margin: 0;">Samskrita Bharati</h1>
    </div>

    <!-- Content Section -->
    <div style="padding: 20px;">
      <h2 style="font-size: 20px; color: #333333;">Your Order Has Been Cancelled</h2>
      <p style="font-size: 16px; color: #666666; line-height: 1.5;">
        We regret to inform you that your order has been cancelled.
      </p>
      <div style="font-size: 16px; color: #333333; margin-top: 20px;">
        ${orderSummaryHtml}
      </div>
      <p style="font-size: 16px; color: #666666; line-height: 1.5; margin-top: 20px;">
        If you have any questions, please contact us at <a href="mailto:support@samskritabharati.org" style="color: #4CAF50; text-decoration: none;">support@samskritabharati.org</a>.
      </p>
    </div>

    <!-- Footer Section -->
    <div style="text-align: center; font-size: 14px; color: #aaaaaa; margin-top: 20px;">
      <p>© 2024 Samskrita Bharati. All rights reserved.</p>
      <p>Visit us at <a href="https://samskritabharati.onrender.com" style="color: #4CAF50; text-decoration: none;">samskritabharati.org</a></p>
    </div>
  </div>
`;

  // Send email to the user
  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: order.userEmail,
    subject: emailSubject,
    html: emailBody,
  });
};

// Fetch dashboard data (ready for pickup, pending pickup, and past orders)
router.get('/:userId', async (req, res) => {
  try {
    const userId = req.params.userId;

    // Validate if the userId is a valid MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ error: 'Invalid user ID' });
    }

    // Find the user by ID
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Fetch data for the dashboard
    const [readyForPickup, pendingPickup, pastOrders] = await Promise.all([
      // Orders ready for pickup
      PendingOrder.find({
        userEmail: user.email,
        pickupScheduled: true,
      }),
      // Orders pending pickup scheduling
      PendingOrder.find({
        userEmail: user.email,
        pickupScheduled: false,
      }),
      // Past orders (status: Order Completed)
      PendingOrder.find({
        userEmail: user.email,
        status: { $in: ['Order Completed', 'Book Returned'] }, // Include multiple statuses if needed
      }).select('items orderDate status'),
    ]);

    // Include optional metadata or additional calculations (e.g., counts)
    const dashboardData = {
      user: {
        name: user.name,
        email: user.email,
        disabled: user.disabled, // Include disabled status for user-specific logic
      },
      readyForPickup,
      pendingPickup,
      pastOrders,
      counts: {
        readyForPickup: readyForPickup.length,
        pendingPickup: pendingPickup.length,
        pastOrders: pastOrders.length,
      },
    };

    // Respond with the dashboard data
    res.json(dashboardData);
  } catch (error) {
    console.error('Error fetching dashboard data:', error.message);
    res.status(500).json({ error: 'Server error' });
  }
});


// Endpoint to disable/enable a user account (admin only)
router.put('/:userId/disable', async (req, res) => {
  const { userId } = req.params;
  const { disabled } = req.body; // Expect a boolean value for disabled

  try {
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    user.disabled = disabled;  // Set the disabled status
    await user.save();

    res.json({ message: `User account ${disabled ? 'disabled' : 'enabled'} successfully`, user });
  } catch (error) {
    console.error('Error updating user status:', error.message);
    res.status(500).json({ error: 'Failed to update user status' });
  }
});


// Fetch past orders independently
router.get('/user-past-orders/:userId', async (req, res) => {
  const { userId } = req.params;
  try {
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const pastOrders = await PendingOrder.find({
      userEmail: user.email,
      status: 'Order Completed',
    }).select('items orderDate status');

    if (!pastOrders || pastOrders.length === 0) {
      return res.status(404).json({ message: 'No past orders found' });
    }

    res.json(pastOrders);
  } catch (error) {
    console.error('Error fetching past orders:', error.message);
    res.status(500).json({ message: 'Failed to fetch past orders', error: error.message });
  }
});

// Update order status (used for scheduling, picking up, and cancelling)
router.put('/update-order-status/:orderId', async (req, res) => {
  const { orderId } = req.params;
  const { status } = req.body;

  try {
    // Find the order by ID
    const order = await PendingOrder.findById(orderId);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Validate the status change
    const validStatuses = ['Scheduled Pickup', 'Picked Up', 'Cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    // Update the order's status
    order.status = status;
    await order.save();

    res.json({ message: `Order status updated to ${status}`, order });
  } catch (error) {
    console.error('Error updating order status:', error.message);
    res.status(500).json({ error: 'Failed to update order status' });
  }
});

router.put('/cancel-order/:orderId', async (req, res) => {
  const { orderId } = req.params;

  try {
    // Find the order by ID
    const order = await PendingOrder.findById(orderId);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Change the order status to "Cancelled"
    order.status = 'Cancelled';

    // Update the availableCopies for each book in the order
    for (const item of order.items) {
      const book = await Book.findOne({ title: item.title });
      if (book) {
        book.availableCopies += 1; // Increment availableCopies by 1 for each book
        await book.save();
      }
    }

    // Save the updated order
    await order.save();

    // Send a cancellation email
    await sendCancellationEmail(order);

    // Respond with a success message
    res.json({ message: 'Order status updated to Cancelled and email sent', order });
  } catch (error) {
    console.error('Error canceling order:', error.message);
    res.status(500).json({ error: 'Failed to cancel order' });
  }
});

router.post('/:userId/send-delete-account-email', async (req, res) => {
  const { userId } = req.params;

  try {
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const baseUrl = req.protocol + '://' + req.get('host');
    const deleteAccountUrl = `${baseUrl}/delete-account?userId=${userId}`; // Correct URL with query parameter

    const emailBody = `
  <div style="font-family: Arial, sans-serif; background-color: #f9f9f9; padding: 20px; border-radius: 8px; max-width: 600px; margin: 0 auto; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
    <!-- Header Section -->
    <div style="text-align: center; padding-bottom: 20px; border-bottom: 1px solid #e0e0e0;">
      <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/6/6d/SamskritBharati_Nehal.jpg/800px-SamskritBharati_Nehal.jpg" alt="Samskrita Bharati Logo" style="max-width: 150px; margin-bottom: 10px;" />
      <h1 style="font-size: 24px; color: #4CAF50; margin: 0;">Samskrita Bharati</h1>
    </div>

    <!-- Content Section -->
    <div style="padding: 20px;">
      <h2 style="font-size: 20px; color: #333333;">Account Deletion Request</h2>
      <p style="font-size: 16px; color: #666666; line-height: 1.5;">
        You have requested to delete your account. Please click the button below to confirm your account deletion:
      </p>
      <a href="${deleteAccountUrl}" style="display: inline-block; padding: 12px 24px; font-size: 16px; color: #ffffff; background-color: #4CAF50; text-decoration: none; border-radius: 5px; margin: 20px 0;">Delete My Account</a>
      <p style="font-size: 14px; color: #666666; margin-top: 20px;">
        If you did not make this request, you can safely ignore this email.
      </p>
    </div>

    <!-- Footer Section -->
    <div style="text-align: center; font-size: 14px; color: #aaaaaa; margin-top: 20px;">
      <p>© 2024 Samskrita Bharati. All rights reserved.</p>
      <p>Visit us at <a href="https://samskritabharati.onrender.com" style="color: #4CAF50; text-decoration: none;">samskritabharati.org</a></p>
    </div>
  </div>
`;


    await transporter.sendMail({
      from: `"Samskrita Bharati" <${process.env.EMAIL_USER}>`,
      to: user.email,
      subject: 'Confirm Account Deletion',
      html: emailBody,
    });

    res.status(200).json({ message: 'Confirmation email sent' });
  } catch (error) {
    console.error('Error sending confirmation email:', error.message);
    res.status(500).json({ error: 'Failed to send confirmation email' });
  }
});

router.post('/reorder/:userId', async (req, res) => {
  const { userId } = req.params; // Extract userId from URL parameter
  const { isbn, title, image, publication, standard, description } = req.body;

  if (!userId) {
    console.error('No user ID provided in the request.');
    return res.status(400).json({ message: 'User ID is required.' });
  }

  // Log userId to verify it's received correctly
  console.log('Reordering book for user:', userId);

  // Validate userId
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    return res.status(400).json({ message: 'Invalid User ID.' });
  }

  try {
    // Find the user by userId
    const user = await User.findById(userId);
    if (!user) {
      console.error('User not found:', userId);
      return res.status(404).json({ message: 'User not found' });
    }

    // Check if the book is already in the user's cart
    const existingCart = await Cart.findOne({ userEmail: user.email });
    if (existingCart) {
      const isBookInCart = existingCart.items.some(item => item.isbn === isbn);
      if (isBookInCart) {
        console.log('Book is already in the cart');
        return res.status(400).json({ message: 'This book is already in your cart.' });
      }

      // If the book is not in the cart, add it to the cart
      existingCart.items.push({
        isbn,
        title,
        image,
        publication,
        standard,
        description,
      });

      await existingCart.save(); // Save the updated cart

      console.log('Book added to the cart successfully');
      return res.json({ message: 'Book successfully added to the cart', redirectToCart: true });
    } else {
      // If no cart is found, create a new one
      const newCart = new Cart({
        userEmail: user.email,
        items: [{
          isbn,
          title,
          image,
          publication,
          standard,
          description,
        }],
      });

      await newCart.save();
      console.log('New cart created and book added');
      return res.json({ message: 'Book successfully added to the cart', redirectToCart: true });
    }
  } catch (error) {
    console.error('Error while processing reorder:', error.message);
    return res.status(500).json({ message: 'Failed to reorder the book', error: error.message });
  }
});

// Fetch cancelled orders for a specific user
router.get('/cancelled-orders/:userId', async (req, res) => {
  const { userId } = req.params;

  try {
    // Find the user by userId
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Fetch orders with a status of "Cancelled" for the user
    const cancelledOrders = await PendingOrder.find({
      userEmail: user.email,
      status: 'Cancelled',
    }).select('items orderDate status pickupLocation pickupDate pickupTime');

    if (!cancelledOrders || cancelledOrders.length === 0) {
      return res.status(404).json({ message: 'No cancelled orders found' });
    }

    res.json(cancelledOrders);
  } catch (error) {
    console.error('Error fetching cancelled orders:', error.message);
    res.status(500).json({ error: 'Failed to fetch cancelled orders' });
  }
});

router.get('/orders/filter/:userId', async (req, res) => {
  console.log('Route /orders/filter/:userId has been called');
  const { userId } = req.params;
  const { status } = req.query;

  try {
    console.log(`UserId: ${userId}, Status: ${status}`);
    const user = await User.findById(userId);
    if (!user) {
      console.error(`User not found for userId: ${userId}`);
      return res.status(404).json({ error: 'User not found' });
    }

    let query = { userEmail: user.email };
    if (status) {
      const statusArray = status.split(',').map((s) => s.trim());
      console.log(`Filtering orders with status: ${statusArray}`);
      query.status = { $in: statusArray };
    }

    console.log(`Constructed query: ${JSON.stringify(query)}`);
    const orders = await PendingOrder.find(query);
    if (!orders || orders.length === 0) {
      console.warn(`No orders found for query: ${JSON.stringify(query)}`);
      return res.status(404).json({ message: 'No orders found' });
    }

    res.json(orders);
  } catch (error) {
    console.error('Error fetching filtered orders:', error.message);
    res.status(500).json({ error: 'Failed to fetch filtered orders' });
  }
});


// Fetch all picked up and scheduled return orders for a specific user
router.get('/book-returns/:userId', async (req, res) => {
  const { userId } = req.params;
  const { status } = req.query;

  try {
    // Find the user by userId
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Fetch orders with a status of "Scheduled Return" or "Picked Up"
    let query = {
      userEmail: user.email,
      status: { $in: ['Scheduled Return', 'Picked Up'] },
    };

    if (status === 'scheduledReturn') {
      query.status = 'Scheduled Return';
    } else if (status === 'unscheduledReturn') {
      query.status = 'Picked Up';
    }

    const bookReturns = await PendingOrder.find(query)
      .select('items orderDate status returnLocation returnDate returnTime');

    if (!bookReturns || bookReturns.length === 0) {
      return res.status(404).json({ message: 'No book returns found' });
    }

    res.json(bookReturns);
  } catch (error) {
    console.error('Error fetching book returns:', error.message);
    res.status(500).json({ error: 'Failed to fetch book returns' });
  }
});

// Reschedule return action (for "Picked Up" or "Scheduled Return")
router.put('/return-action/:orderId', async (req, res) => {
  const { orderId } = req.params;
  const { action } = req.body; // "schedule" or "reschedule"

  try {
    // Find the order by ID
    const order = await PendingOrder.findById(orderId);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Validate action
    if (action === 'schedule' && order.status !== 'Picked Up') {
      return res.status(400).json({ error: 'Only Picked Up orders can be scheduled for return' });
    }

    if (action === 'reschedule' && order.status !== 'Scheduled Return') {
      return res.status(400).json({ error: 'Only Scheduled Return orders can be rescheduled' });
    }

    // Update the order status
    if (action === 'schedule') {
      order.status = 'Scheduled Return';
    } else if (action === 'reschedule') {
      // Rescheduling logic (e.g., updating return date/time, if necessary)
      order.returnDate = new Date(); // Example: reschedule to current date
    }

    await order.save();
    res.json(order); // Send the updated order back to the frontend

  } catch (error) {
    console.error('Error updating order:', error.message);
    res.status(500).json({ error: 'Failed to update order' });
  }
});

export default router;