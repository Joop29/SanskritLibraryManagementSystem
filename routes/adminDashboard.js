import { Router } from 'express';
import { check, validationResult } from 'express-validator';
import multer, { diskStorage } from 'multer';
import { extname } from 'path';
import Book from '../models/Book.js';
import PickupTime from '../models/PickupTime.js';
import PendingOrder from '../models/PendingOrder.js';
import User from '../models/User.js';
import nodemailer from 'nodemailer';

const router = Router();

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const storage = diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, `${Date.now()}${extname(file.originalname)}`)
});
const upload = multer({ storage });

const sendStatusUpdateEmail = async (order, status, req, isAccountDisabled = false) => {

  const baseUrl = `${req.protocol}://${req.get('host')}`;
  const itemsHtml = order.items
    .map(
      (item) =>
        `<li style="margin-bottom: 10px;">${item.title} - <img src="${item.image}" alt="${item.title}" style="width:100px; border-radius: 5px; margin-left: 10px;"></li>`
    )
    .join('');

  const orderSummaryHtml = `
    <div style="margin-top: 20px; padding: 15px; background-color: #f9f9f9; border-radius: 8px;">
      <h3 style="font-size: 18px; color: #333;">Order Summary</h3>
      <p style="font-size: 16px; color: #555;">Name: ${order.customerDetails.firstName} ${order.customerDetails.lastName}</p>
      <p style="font-size: 16px; color: #555;">Email: ${order.userEmail}</p>
      <p style="font-size: 16px; color: #555;">Phone Number: ${order.customerDetails.phoneNumber}</p>
      <ul style="font-size: 16px; color: #333; list-style: none; padding: 0; margin: 0;">
        ${itemsHtml}
      </ul>
    </div>
  `;

  let emailSubject = '';
  let emailBody = '';

  const baseEmailTemplate = (title, bodyContent) => `
    <div style="font-family: Arial, sans-serif; background-color: #ffffff; padding: 20px; border-radius: 8px; max-width: 600px; margin: 0 auto; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
      <!-- Header Section -->
      <div style="text-align: center; padding-bottom: 20px; border-bottom: 1px solid #e0e0e0;">
        <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/6/6d/SamskritBharati_Nehal.jpg/800px-SamskritBharati_Nehal.jpg" alt="Samskrita Bharati Logo" style="max-width: 150px; margin-bottom: 10px;" />
        <h1 style="font-size: 24px; color: #4CAF50; margin: 0;">Samskrita Bharati</h1>
      </div>

      <!-- Content Section -->
      <div style="padding: 20px;">
        <h2 style="font-size: 20px; color: #333;">${title}</h2>
        <div style="font-size: 16px; color: #666; line-height: 1.5;">
          ${bodyContent}
        </div>
        ${orderSummaryHtml}
      </div>

      <!-- Footer Section -->
      <div style="text-align: center; font-size: 14px; color: #aaaaaa; margin-top: 20px;">
        <p>© 2024 Samskrita Bharati. All rights reserved.</p>
        <p>Visit us at <a href="https://samskritabharati.onrender.com" style="color: #4CAF50; text-decoration: none;">samskritabharati.org</a></p>
      </div>
    </div>
  `;

  switch (status) {
    case 'Order Completed':
      emailSubject = 'Your Order Has Been Completed Successfully';
      emailBody = baseEmailTemplate(
        'Order Completed',
        'We are happy to inform you that your order has been completed successfully. Thank you for your business!'
      );
      break;
    case 'Cancelled':
      emailSubject = 'Your Order Has Been Cancelled';
      emailBody = baseEmailTemplate(
        'Order Cancelled',
        'Your order has been cancelled. If this was a mistake or if you have any questions, please contact us.'
      );
      break;
    case 'Scheduled Pickup':
      emailSubject = 'Your Order Has Been Scheduled for Pickup';
      emailBody = baseEmailTemplate(
        'Order Scheduled for Pickup',
        'Your order has been scheduled for pickup. Please find the details below:'
      );
      break;
      case 'Picked Up':
      const scheduleReturnUrl = `${baseUrl}/schedule-return?id=${order._id}`;
      emailSubject = 'Order Picked Up';
      emailBody = baseEmailTemplate(
        'Order Picked Up',
        `Thank you! Your order has been picked up. We hope you enjoy your items!<br>
        You need to return the books within 7 business days. Please schedule a time and location to return all the books in your order.<br>
        <a href="${scheduleReturnUrl}" style="display: inline-block; padding: 10px 20px; background-color: #007bff; color: white; text-decoration: none; border-radius: 5px;">Schedule Return</a>`
      );
      break;
    case 'Order Lost':
      emailSubject = 'Your Order Has Been Marked as Lost';
      emailBody = baseEmailTemplate(
        'Order Marked as Lost',
        'We regret to inform you that your order has been marked as lost. Please contact us for assistance.'
      );
      break;
    default:
      emailSubject = 'Order Status Update';
      emailBody = baseEmailTemplate(
        'Order Status Update',
        `Your order status has been updated to "${status}".`
      );
  }

  if (isAccountDisabled) {
    emailBody += `
      <div style="margin-top: 20px; padding: 15px; background-color: #ffe5e5; border-radius: 8px;">
        <p style="font-size: 16px; color: #d9534f;"><strong>Your account has been disabled.</strong></p>
        <p style="font-size: 14px; color: #666;">If you have any questions, please contact support.</p>
      </div>
    `;
  }
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: order.userEmail,
      subject: emailSubject,
      html: emailBody,
    });

    console.log(`Email sent successfully to ${order.userEmail} with status "${status}"`);
  } catch (error) {
    console.error('Error sending email:', error);
  }
};


router.get('/books', async (req, res) => {
  try {
    const books = await Book.find();
    res.json(books);
  } catch (error) {
    console.error('Error fetching books:', error);
    res.status(500).json({ message: 'Failed to fetch books' });
  }
});

router.post(
  '/books',
  upload.single('image'), // For file uploads
  [
    check('title').notEmpty().withMessage('Title is required'),
    check('publication').notEmpty().withMessage('Publication is required'),
    check('standard').isInt({ min: 1 }).withMessage('Standard must be a positive integer'),
    check('isbn').notEmpty().withMessage('ISBN is required'),
    check('description').notEmpty().withMessage('Description is required'),
    check('availableCopies').isInt({ min: 0 }).withMessage('Available Copies must be a non-negative integer'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    let image = req.body.imageUrl; // Default to URL
    if (req.file) {
      image = `/uploads/${req.file.filename}`; // Use uploaded file if present
    }

    try {
      const newBook = new Book({
        title: req.body.title,
        publication: req.body.publication,
        standard: parseInt(req.body.standard),
        isbn: req.body.isbn,
        description: req.body.description,
        image,
        publicationYear: req.body.publicationYear,
        availableCopies: parseInt(req.body.availableCopies),
      });

      await newBook.save();
      res.status(201).json(newBook);
    } catch (error) {
      console.error('Error adding book:', error);
      res.status(500).json({ message: 'Failed to add book' });
    }
  }
);

router.delete('/books/:id', async (req, res) => {
  try {
    const bookId = req.params.id;
    const result = await Book.findByIdAndDelete(bookId);
    if (!result) {
      return res.status(404).json({ message: 'Book not found' });
    }
    res.status(200).json({ message: 'Book deleted successfully' });
  } catch (error) {
    console.error('Error deleting book:', error);
    res.status(500).json({ message: 'Failed to delete book' });
  }
});

router.get('/location-suggestions', async (req, res) => {
  const { query, day } = req.query;

  try {
    const normalizedLocation = query?.trim().toLowerCase();
    const normalizedDay = day?.trim().toLowerCase();

    const exactMatch = await PickupTime.findOne({
      location: new RegExp(`^${normalizedLocation}$`, 'i'),
      day: new RegExp(`^${normalizedDay}$`, 'i'),
    });

    const allTimeSlots = Array.from({ length: 24 }, (_, index) => {
      const hour = 8 + Math.floor(index / 2);
      const minute = index % 2 === 0 ? '00' : '30';
      return `${hour}:${minute}`;
    });

    if (exactMatch) {
      const occupiedSlots = exactMatch.timeSlots.map((slot) => slot.time);

      const availableTimeSlots = allTimeSlots.filter(
        (slot) => !occupiedSlots.includes(slot)
      );

      return res.json({
        availableTimeSlots,
        occupiedSlots,
      });
    } else {
      return res.json({
        availableTimeSlots: allTimeSlots,
        occupiedSlots: [],
      });
    }
  } catch (error) {
    console.error('Error in location suggestions:', error);
    res.status(500).json({ error: 'Failed to fetch location suggestions' });
  }
});

router.get('/pickup-times', async (req, res) => {
  const { location, day } = req.query;

  try {
    let pickupTimes;

    if (location && day) {
      console.log(`Fetching pickup times for location: ${location}, day: ${day}`);

      // Query the database strictly for the provided location and day
      pickupTimes = await PickupTime.find({
        location: { $regex: `^${location}$`, $options: 'i' },
        day,
      });

      console.log(`Matching pickup times: ${JSON.stringify(pickupTimes)}`);
    } else {
      console.log('Fetching all pickup times');
      // Return all pickup times if no filters are provided
      pickupTimes = await PickupTime.find();
    }

    res.status(200).json(pickupTimes);
  } catch (err) {
    console.error('Error fetching pickup times:', err);
    res.status(500).json({ message: 'Failed to fetch pickup times' });
  }
});

router.post('/pickup-times', async (req, res) => {
  const { location, day, timeSlots } = req.body;
  const normalizedLocation = location.toLowerCase().trim();
  const normalizedDay = day.toLowerCase().trim();

  try {
    // Fetch existing pickup times for the same location and day
    const existingPickupTime = await PickupTime.findOne({
      location: new RegExp(`^${normalizedLocation}$`, 'i'),
      day: new RegExp(`^${normalizedDay}$`, 'i'),
    });

    if (existingPickupTime) {
      // Merge existing time slots with new ones
      const existingTimes = new Set(existingPickupTime.timeSlots.map((slot) => slot.time));
      const mergedTimeSlots = [
        ...existingPickupTime.timeSlots, // Keep existing slots
        ...timeSlots.filter((slot) => !existingTimes.has(slot.time)), // Add new slots
      ];

      existingPickupTime.timeSlots = mergedTimeSlots;
      await existingPickupTime.save();
      return res.status(200).json(existingPickupTime);
    } else {
      const newPickupTime = new PickupTime({
        location: normalizedLocation,
        day: normalizedDay,
        timeSlots,
      });

      await newPickupTime.save();
      return res.status(201).json(newPickupTime);
    }
  } catch (error) {
    console.error('Error adding pickup time:', error);
    res.status(500).json({ message: 'Failed to add pickup time.' });
  }
});

router.get('/pickup-times/filter-slots/:id', async (req, res) => {
  const { id } = req.params;
  const { location, day } = req.query;

  try {
    const normalizedDay = day.trim().toLowerCase();
    const normalizedLocation = location.trim().toLowerCase();

    // Fetch all time slots for the given day and location, excluding the current pickup time
    const otherBookings = await PickupTime.find({
      _id: { $ne: id }, // Exclude the current booking
      location: new RegExp(`^${normalizedLocation}$`, 'i'),
      day: new RegExp(`^${normalizedDay}$`, 'i'),
    });

    const allTimeSlots = Array.from({ length: 24 }, (_, index) => {
      const hour = 8 + Math.floor(index / 2);
      const minute = index % 2 === 0 ? '00' : '30';
      return `${hour}:${minute}`;
    });

    // Gather all occupied time slots from other bookings
    const occupiedTimeSlots = otherBookings.flatMap((entry) =>
      entry.timeSlots.map((slot) => slot.time)
    );

    // Filter out occupied slots
    const availableTimeSlots = allTimeSlots.filter(
      (slot) => !occupiedTimeSlots.includes(slot)
    );

    res.status(200).json({ availableTimeSlots, occupiedTimeSlots });
  } catch (error) {
    console.error('Error filtering time slots:', error);
    res.status(500).json({ message: 'Failed to fetch filtered time slots' });
  }
});


router.put('/pickup-times/:id', async (req, res) => {
  const { id } = req.params;
  const { location, day, timeSlots } = req.body;

  try {
    const existingPickupTime = await PickupTime.findById(id);
    if (!existingPickupTime) {
      return res.status(404).json({ message: 'Pickup time not found' });
    }

    // Check for duplicate time slots in the updated array
    const seenTimes = new Set();
    const hasDuplicates = timeSlots.some((slot) => {
      if (seenTimes.has(slot.time)) {
        return true;
      }
      seenTimes.add(slot.time);
      return false;
    });

    if (hasDuplicates) {
      return res.status(400).json({
        message: 'Duplicate time slots found. Each time slot must be unique.',
      });
    }

    // Replace the existing time slots with the updated array
    existingPickupTime.location = location.toLowerCase();
    existingPickupTime.day = day.trim().toLowerCase();
    existingPickupTime.timeSlots = timeSlots;

    const updatedPickupTime = await existingPickupTime.save();

    res.status(200).json(updatedPickupTime);
  } catch (error) {
    console.error('Error updating pickup time:', error);
    res.status(500).json({ message: 'Failed to update pickup time' });
  }
});


router.delete('/pickup-times/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const result = await PickupTime.findByIdAndDelete(id);
    if (!result) {
      return res.status(404).json({ message: 'Pickup time not found' });
    }
    res.status(200).json({ message: 'Pickup time deleted successfully' });
  } catch (error) {
    console.error('Error deleting pickup time:', error);
    res.status(500).json({ message: 'Failed to delete pickup time' });
  }
});

router.get('/books-with-users', async (req, res) => {
  try {
    const orders = await PendingOrder.find({
      status: { $in: ['Pending Pickup', 'Scheduled Pickup'] },
    }).populate('customerDetails');

    res.json(orders);
  } catch (error) {
    console.error('Error fetching books on order:', error.message);
    res.status(500).json({ message: 'Failed to fetch books on order', error: error.message });
  }
});


router.get('/user-orders', async (req, res) => {
  const { userEmail, status } = req.query;

  if (!userEmail) {
    return res.status(400).json({ error: 'User email is required' });
  }

  try {
    const query = { userEmail };
    if (status) query.status = status;

    const orders = await PendingOrder.find(query).select('items customerDetails userEmail orderDate status');
    if (!Array.isArray(orders)) {
      return res.status(404).json({ message: 'No orders found for this user' });
    }

    res.json(orders);
  } catch (error) {
    console.error('Error fetching user orders:', error.message);
    res.status(500).json({ error: 'Failed to fetch user orders', message: error.message });
  }
});

router.put('/update-order-status/:id', async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const validStatuses = ['Picked Up', 'Cancelled', 'Scheduled Pickup', 'Order Completed', 'Order Lost'];

  if (!validStatuses.includes(status)) {
    return res.status(400).json({ message: 'Invalid status value' });
  }

  try {
    const order = await PendingOrder.findById(id).populate('customerDetails');
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    order.status = status;

    if (status === 'Cancelled') {
      order.pickupLocation = undefined;
      order.pickupDate = undefined;
      order.pickupTime = undefined;
    }

    await order.save();

    // Pass `req` to the email function
    await sendStatusUpdateEmail(order, status, req);

    res.status(200).json({
      message: `Order status updated to "${status}" and email notification sent.`,
      order,
    });
  } catch (error) {
    console.error('Error updating order status:', error.message);
    res.status(500).json({ message: 'Failed to update order status', error: error.message });
  }
});


router.get('/users', async (req, res) => {
  try {
    const users = await User.find().select('name email role verified createdAt lastLoggedIn disabled');
    if (!Array.isArray(users)) {
      return res.status(500).json({ message: 'Unexpected response format' });
    }
    res.json(users);
  } catch (error) {
    console.error('Error fetching users:', error.message);
    res.status(500).json({ message: 'Failed to fetch users', error: error.message });
  }
});

router.get('/orders-completed', async (req, res) => {
  try {
    const orders = await PendingOrder.find({ status: 'Order Completed' }).populate('customerDetails'); // Adjust to match your schema

    if (!orders || orders.length === 0) {
      return res.status(404).json({ message: 'No completed orders found' });
    }

    res.json(orders);
  } catch (error) {
    console.error('Error fetching completed orders:', error.message);
    res.status(500).json({ message: 'Failed to fetch completed orders', error: error.message });
  }
});

router.get('/orders-cancelled', async (req, res) => {
  try {
    const orders = await PendingOrder.find({ status: 'Cancelled' }).populate('customerDetails'); // Adjust to match your schema

    if (!orders || orders.length === 0) {
      return res.status(404).json({ message: 'No cancelled orders found' });
    }

    res.json(orders);
  } catch (error) {
    console.error('Error fetching cancelled orders:', error.message);
    res.status(500).json({ message: 'Failed to fetch cancelled orders', error: error.message });
  }
});

router.get('/returns', async (req, res) => {
  try {
    const returns = await PendingOrder.find({ status: { $in: ['Picked Up', 'Scheduled Return'] } })
      .select('items userEmail orderDate status returnLocation returnDate returnTime')
      .exec();

    if (!returns || returns.length === 0) {
      return res.status(200).json([]); // Return an empty array if no data is found
    }

    res.status(200).json(returns);
  } catch (error) {
    console.error('Error fetching returns:', error.message);
    res.status(500).json({ message: 'Failed to fetch returns', error: error.message });
  }
});

router.put('/complete-order/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const order = await PendingOrder.findById(id);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (order.status !== 'Picked Up' && order.status !== 'Scheduled Return' && order.status !== 'Order Lost') {
      return res.status(400).json({ message: 'Order cannot be completed from the current status.' });
    }

    // Update the status to "Order Completed"
    order.status = 'Order Completed';
    await order.save();

    // Update the availableCopies for each book in the order
    for (const item of order.items) {
      const book = await Book.findOne({ title: item.title });
      if (book) {
        book.availableCopies += 1; // Increment the availableCopies
        await book.save();
      }
    }

    // Send email notification for completing the order
    await sendStatusUpdateEmail(order, 'Order Completed', req);


    res.status(200).json({ message: 'Order completed successfully and email sent.', order });
  } catch (error) {
    console.error('Error completing order:', error.message);
    res.status(500).json({ message: 'Failed to complete order', error: error.message });
  }
});

router.put('/cancel-order/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const order = await PendingOrder.findById(id);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Change the status of the order to "Cancelled"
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

    // Send an email notification for cancellation
    await sendStatusUpdateEmail(order, 'Cancelled', req);


    res.json({ message: 'Order status updated to Cancelled and available copies updated', order });
  } catch (error) {
    console.error('Error canceling order:', error.message);
    res.status(500).json({ error: 'Failed to cancel order', message: error.message });
  }
});

// Route to disable a user account
router.put('/disable-account/:userId', async (req, res) => {
  const { userId } = req.params;

  try {
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Mark the user as disabled
    user.disabled = true;
    await user.save();

    res.status(200).json({ message: 'User account has been disabled' });
  } catch (error) {
    console.error('Error disabling account:', error);
    res.status(500).json({ message: 'Failed to disable account' });
  }
});

router.put('/lost-orders/:orderId', async (req, res) => {
  const { orderId } = req.params;
  const { isAccountDisabled } = req.body; // Expect `isAccountDisabled` as input

  try {
    // Find the order by ID
    const order = await PendingOrder.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Update the order status to "Order Lost"
    order.status = 'Order Lost';
    await order.save();

    if (isAccountDisabled) {
      const user = await User.findOne({ email: order.userEmail }); // Find user by email
      if (user) {
        user.disabled = true; // Mark the user as disabled
        await user.save();
        console.log(`User account disabled: ${user.email}`);
      } else {
        return res.status(404).json({ message: 'User not found' });
      }
    }

    await sendStatusUpdateEmail(order, 'Order Lost', req, isAccountDisabled);

    res.status(200).json({
      message: 'Order marked as lost. Email notification sent.',
      order,
      isAccountDisabled,
    });
  } catch (error) {
    console.error('Error marking order as lost:', error);
    res.status(500).json({ message: 'Failed to mark order as lost', error: error.message });
  }
});

router.get('/lost-orders', async (req, res) => {
  try {
    // Fetch lost orders from the database
    const lostOrders = await PendingOrder.find({ status: 'Order Lost' });
    res.json(lostOrders); // Send the lost orders as the response
  } catch (err) {
    console.error('Error fetching lost orders:', err);
    res.status(500).json({ message: 'Failed to fetch lost orders' });
  }
});

router.put('/toggle-account/:userId', async (req, res) => {
  const { userId } = req.params;

  try {
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Log current status before toggling
    console.log(`Current status for user ${userId}:`, user.disabled);

    // Toggle the disabled field
    user.disabled = !user.disabled;
    await user.save();

    // Log new status after toggling
    console.log(`New status for user ${userId}:`, user.disabled);

    // Send email notification
    const emailSubject = user.disabled
      ? 'Your Account Has Been Disabled'
      : 'Your Account Has Been Enabled';
    const emailBody = `
      <h3>Hello ${user.name},</h3>
      <p>Your account has been ${user.disabled ? 'disabled' : 'enabled'} by an administrator.</p>
      <p>If you have any questions, please contact support.</p>
    `;

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: user.email,
      subject: emailSubject,
      html: emailBody,
    });

    res.status(200).json({ message: 'Account status updated successfully and email sent', user });
  } catch (error) {
    console.error('Error toggling account status:', error);
    res.status(500).json({ message: 'Failed to update account status', error: error.message });
  }
});


export default router;