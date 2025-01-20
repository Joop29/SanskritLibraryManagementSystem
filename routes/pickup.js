import express from 'express';
import { Types } from 'mongoose';
import PendingOrder from '../models/PendingOrder.js';
import PickupTime from '../models/PickupTime.js';
import User from '../models/User.js';
import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const checkIfUserIsDisabled = async (req, res, next) => {
  const { email } = req.query; // Expect email in the query
  if (!email) {
    return res.status(400).json({ message: 'Email is required.' });
  }

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    if (user.disabled) {
      return res.status(403).json({ message: 'Your account has been disabled. Please contact support.' });
    }

    next(); // Proceed if the user is not disabled
  } catch (error) {
    console.error('Error checking user status:', error);
    res.status(500).json({ message: 'Server error. Failed to verify user.' });
  }
};


const router = express.Router();


router.get('/available-slots', async (req, res) => {
  const { pickupDay, pickupLocation } = req.query;
  console.log(`Fetching available slots for location: ${pickupLocation} and day: ${pickupDay}`);

  try {
    // Helper function to get the actual date of the upcoming specified weekday
    const getDayOfWeekDate = (dayName) => {
      const today = new Date();
      const daysOfWeek = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
      const targetDay = daysOfWeek.indexOf(dayName.toLowerCase());

      if (targetDay === -1) {
        throw new Error('Invalid day name');
      }

      const diff = (targetDay + 7 - today.getDay()) % 7;
      const targetDate = new Date(today);
      targetDate.setDate(today.getDate() + diff);
      targetDate.setHours(0, 0, 0, 0); // Set time to midnight for consistency
      return targetDate;
    };

    const targetDate = getDayOfWeekDate(pickupDay); // Get the target date based on the day of the week
    console.log(`Target date for ${pickupDay}: ${targetDate.toDateString()}`);

    const pickupTimes = await PickupTime.findOne({
      location: new RegExp('^' + pickupLocation + '$', 'i'), // Case insensitive
      day: new RegExp('^' + pickupDay + '$', 'i')            // Case insensitive
    });

    if (!pickupTimes) {
      console.log('No pickup times found for the specified location and day.');
      return res.status(404).json({ message: 'No pickup times available for this day and location.' });
    }

    // Iterate over time slots and check the number of bookings (scheduled pickups) for each
    const availableSlots = await Promise.all(pickupTimes.timeSlots.map(async (slot) => {
      // Count how many pickups are already scheduled for this time slot
      const scheduledPickups = await PendingOrder.countDocuments({
        pickupDate: { $eq: targetDate },  // Match the actual target date
        pickupLocation,
        pickupTime: slot.time,
        pickupScheduled: true
      });

      // If scheduled pickups are less than maxBookings, the slot is available
      if (scheduledPickups < slot.maxBookings) {
        return slot;
      } else {
        return null; // If the slot is fully booked, return null
      }
    }));

    const availableTimeSlots = availableSlots.filter(slot => slot !== null);

    if (availableTimeSlots.length === 0) {
      console.log('All slots are fully booked for the selected day and location.');
      return res.status(404).json({ message: 'No available slots left for this day and location.' });
    }

    console.log('Available pickup times:', availableTimeSlots);
    res.json(availableTimeSlots);
  } catch (error) {
    console.error('Server error fetching time slots:', error);
    res.status(500).json({ error: 'Server error fetching time slots' });
  }
});

router.post('/schedule', async (req, res) => {
  const { orderId, email, pickupDate, pickupTime, pickupLocation } = req.body;

  try {
    const formattedPickupDate = new Date(pickupDate);
    console.log('Request Data:', { orderId, email, pickupDate, pickupTime, pickupLocation });

    // Normalize the location and day
    const normalizedLocation = pickupLocation.toLowerCase();
    const normalizedDay = formattedPickupDate.toLocaleString('en-US', { weekday: 'long' }).toLowerCase();

    console.log('Normalized Query:', { location: normalizedLocation, day: normalizedDay });

    // Find the order
    const order = await PendingOrder.findById(orderId);
    if (!order) {
      console.error('Order not found:', orderId);
      return res.status(404).json({ message: 'Order not found' });
    }

    // Find the pickup entry
    const pickupEntry = await PickupTime.findOne({
      location: normalizedLocation,
      day: normalizedDay,
    });

    if (!pickupEntry) {
      console.error('Pickup location and day not found:', { pickupLocation: normalizedLocation, day: normalizedDay });
      return res.status(404).json({ message: 'Location or day not found.' });
    }

    // Find the matching time slot
    const slot = pickupEntry.timeSlots.find(slot => slot.time === pickupTime);
    if (!slot || slot.maxBookings <= 0) {
      console.error('Time slot not available:', { pickupTime, availableSlots: pickupEntry.timeSlots });
      return res.status(404).json({ message: 'Time slot not available.' });
    }

    // Helper function to generate the order summary
    const generateOrderSummary = (order) => {
      return order.items
        .map(
          (item) =>
            `<li>${item.title} - ${item.publication} (Standard: ${item.standard})</li>`
        )
        .join('');
    };

    // Handle rescheduling logic
    if (order.pickupScheduled) {
      console.log('Order is already scheduled, handling rescheduling logic...');

      // Increment maxBookings of the previous time slot
      const previousEntry = await PickupTime.findOne({
        location: order.pickupLocation,
        day: order.pickupDate.toLocaleString('en-US', { weekday: 'long' }).toLowerCase(),
      });

      if (previousEntry) {
        const previousSlot = previousEntry.timeSlots.find(slot => slot.time === order.pickupTime);
        if (previousSlot) {
          previousSlot.maxBookings += 1;
          await previousEntry.save();
        }
      }

      // Decrement maxBookings of the new time slot
      slot.maxBookings -= 1;
      await pickupEntry.save();

      // Update order details
      order.pickupDate = formattedPickupDate;
      order.pickupTime = pickupTime;
      order.pickupLocation = normalizedLocation;
      order.status = 'Scheduled Pickup';
      await order.save();

      // Send reschedule confirmation email with order summary
      await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: email,
        subject: 'Pickup Rescheduled Successfully',
        html: `
          <div style="font-family: Arial, sans-serif; background-color: #f9f9f9; padding: 20px; border-radius: 8px; max-width: 600px; margin: 0 auto; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
            <!-- Header Section -->
            <div style="text-align: center; padding-bottom: 20px; border-bottom: 1px solid #e0e0e0;">
              <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/6/6d/SamskritBharati_Nehal.jpg/800px-SamskritBharati_Nehal.jpg" alt="Samskrita Bharati Logo" style="max-width: 150px; margin-bottom: 10px;" />
              <h1 style="font-size: 24px; color: #4CAF50; margin: 0;">Samskrita Bharati</h1>
            </div>
      
            <!-- Content Section -->
            <div style="padding: 20px;">
              <h2 style="font-size: 20px; color: #333333;">Pickup Rescheduled Successfully</h2>
              <p style="font-size: 16px; color: #666666; line-height: 1.5;">
                Your pickup has been successfully rescheduled to:
              </p>
              <ul style="font-size: 16px; color: #333333; list-style: none; padding: 0;">
                <li><strong>Date:</strong> ${formattedPickupDate.toDateString()}</li>
                <li><strong>Time:</strong> ${pickupTime}</li>
                <li><strong>Location:</strong> ${pickupLocation}</li>
              </ul>
      
              <h3 style="font-size: 18px; color: #333333; margin-top: 20px;">Order Summary</h3>
              <p style="font-size: 16px; color: #333333; margin: 5px 0;"><strong>Customer Name:</strong> ${order.customerDetails.firstName} ${order.customerDetails.lastName}</p>
              <p style="font-size: 16px; color: #333333; margin: 5px 0;"><strong>Phone Number:</strong> ${order.customerDetails.phoneNumber}</p>
              <p style="font-size: 16px; color: #333333; margin: 5px 0;"><strong>Items:</strong></p>
              <ul style="font-size: 16px; color: #333333; padding-left: 20px;">
                ${generateOrderSummary(order)}
              </ul>
              <p style="font-size: 16px; color: #666666; margin-top: 20px;">Thank you for choosing our service!</p>
            </div>
      
            <!-- Footer Section -->
            <div style="text-align: center; font-size: 14px; color: #aaaaaa; margin-top: 20px;">
              <p>© 2024 Samskrita Bharati. All rights reserved.</p>
              <p>Visit us at <a href="https://samskritabharati.onrender.com" style="color: #4CAF50; text-decoration: none;">samskritabharati.org</a></p>
            </div>
          </div>
        `,
      });

      console.log('Reschedule confirmation email sent to:', email);
      return res.status(200).json({ message: 'Pickup rescheduled successfully' });
    }

    // New scheduling logic
    slot.maxBookings -= 1;
    await pickupEntry.save();

    order.pickupDate = formattedPickupDate;
    order.pickupTime = pickupTime;
    order.pickupLocation = normalizedLocation;
    order.pickupScheduled = true;
    order.status = 'Scheduled Pickup';
    await order.save();

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Pickup Scheduled Successfully',
      html: `
        <div style="font-family: Arial, sans-serif; background-color: #f9f9f9; padding: 20px; border-radius: 8px; max-width: 600px; margin: 0 auto; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
          <!-- Header Section -->
          <div style="text-align: center; padding-bottom: 20px; border-bottom: 1px solid #e0e0e0;">
            <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/6/6d/SamskritBharati_Nehal.jpg/800px-SamskritBharati_Nehal.jpg" alt="Samskrita Bharati Logo" style="max-width: 150px; margin-bottom: 10px;" />
            <h1 style="font-size: 24px; color: #4CAF50; margin: 0;">Samskrita Bharati</h1>
          </div>
    
          <!-- Content Section -->
          <div style="padding: 20px;">
            <h2 style="font-size: 20px; color: #333333;">Pickup Scheduled Successfully</h2>
            <p style="font-size: 16px; color: #666666; line-height: 1.5;">
              Your pickup has been successfully scheduled for:
            </p>
            <ul style="font-size: 16px; color: #333333; list-style: none; padding: 0;">
              <li><strong>Date:</strong> ${formattedPickupDate.toDateString()}</li>
              <li><strong>Time:</strong> ${pickupTime}</li>
              <li><strong>Location:</strong> ${pickupLocation}</li>
            </ul>
    
            <h3 style="font-size: 18px; color: #333333; margin-top: 20px;">Order Summary</h3>
            <p style="font-size: 16px; color: #333333; margin: 5px 0;"><strong>Customer Name:</strong> ${order.customerDetails.firstName} ${order.customerDetails.lastName}</p>
            <p style="font-size: 16px; color: #333333; margin: 5px 0;"><strong>Phone Number:</strong> ${order.customerDetails.phoneNumber}</p>
            <p style="font-size: 16px; color: #333333; margin: 5px 0;"><strong>Items:</strong></p>
            <ul style="font-size: 16px; color: #333333; padding-left: 20px;">
              ${generateOrderSummary(order)}
            </ul>
            <p style="font-size: 16px; color: #666666; margin-top: 20px;">
              Please bring a valid photo ID for verification.
            </p>
            <p style="font-size: 16px; color: #666666; margin-top: 20px;">
              Thank you for choosing our service!
            </p>
          </div>
    
          <!-- Footer Section -->
          <div style="text-align: center; font-size: 14px; color: #aaaaaa; margin-top: 20px;">
            <p>© 2024 Samskrita Bharati. All rights reserved.</p>
            <p>Visit us at <a href="https://samskritabharati.onrender.com" style="color: #4CAF50; text-decoration: none;">samskritabharati.org</a></p>
          </div>
        </div>
      `,
    });

    console.log('Confirmation email sent to:', email);
    res.status(200).json({ message: 'Pickup scheduled successfully' });
  } catch (error) {
    console.error('Error scheduling pickup:', error);
    res.status(500).json({ message: 'Failed to schedule pickup.' });
  }
});


router.get('/scheduled', async (req, res) => {
  const { email, id } = req.query;

  try {
    console.log(`Fetching scheduled pickup for email: ${email} and id: ${id}`);

    const scheduledPickup = await PendingOrder.findOne({
      userEmail: email,
      _id: new Types.ObjectId(id),
      pickupScheduled: true,
    });

    if (scheduledPickup) {
      console.log('Scheduled pickup found:', scheduledPickup);
      return res.status(200).json({ scheduledPickup });
    } else {
      console.log('No scheduled pickup found.');
      return res.status(404).json({ message: 'No scheduled pickup found for this entry.' });
    }
  } catch (error) {
    console.error('Error fetching scheduled pickup:', error.message);
    res.status(500).json({ error: 'Failed to fetch scheduled pickup' });
  }
});

// Route to get all pending pickups (not scheduled yet)
router.get('/pending', async (req, res) => {
  try {
    const pendingOrders = await PendingOrder.find({ pickupScheduled: false });
    res.json(pendingOrders);
  } catch (error) {
    console.error('Error fetching pending pickups:', error.message);
    res.status(500).json({ error: 'Failed to fetch pending pickups.' });
  }
});

// Route to get unique pickup locations
router.get('/locations', checkIfUserIsDisabled, async (req, res) => {
  try {
    const locations = await PickupTime.distinct('location');
    res.status(200).json({ locations });
  } catch (error) {
    console.error('Error fetching pickup locations:', error.message);
    res.status(500).json({ error: 'Failed to fetch pickup locations' });
  }
});

router.get('/fully-booked-dates', checkIfUserIsDisabled, async (req, res) => {
  try {
    const fullyBookedDays = await PickupTime.aggregate([
      { $unwind: '$timeSlots' },
      { $match: { 'timeSlots.bookings': { $gte: '$timeSlots.maxBookings' } } },
      { $group: { _id: '$day', locations: { $addToSet: '$location' } } }
    ]);

    const disabledDates = fullyBookedDays.map(day => day._id); // Adjust format if necessary
    res.status(200).json({ disabledDates });
  } catch (error) {
    console.error('Error fetching fully booked dates:', error.message);
    res.status(500).json({ error: 'Failed to fetch fully booked dates' });
  }
});

router.post('/schedule-return', async (req, res) => {
  const { orderId, email, returnDate, returnTime, returnLocation } = req.body;

  console.log(`Attempting to schedule return for: ${email} on ${returnDate} at ${returnTime}`);

  try {
    const formattedReturnDate = new Date(returnDate);
    const normalizedLocation = returnLocation.toLowerCase();
    const normalizedDay = formattedReturnDate.toLocaleString('en-US', { weekday: 'long' }).toLowerCase();

    console.log('Normalized Query:', { location: normalizedLocation, day: normalizedDay });

    // Check if the return time entry exists
    const returnEntry = await PickupTime.findOne({
      location: normalizedLocation,
      day: normalizedDay,
    });

    if (!returnEntry || !returnEntry.timeSlots.some(slot => slot.time === returnTime)) {
      console.log('Return entry not found or time slot not available.');
      return res.status(404).json({ message: 'Time slot not available.' });
    }

    const timeSlot = returnEntry.timeSlots.find(slot => slot.time === returnTime);

    // Find the pending order by orderId
    const order = await PendingOrder.findById(orderId);

    if (!order) {
      console.log('Order not found');
      return res.status(404).json({ message: 'Order not found' });
    }

    // Helper function to generate the order summary
    const generateOrderSummary = (order) => {
      return order.items
        .map(
          (item) =>
            `<li>${item.title} - ${item.publication} (Standard: ${item.standard})</li>`
        )
        .join('');
    };

    // Handle the case where return is already scheduled
    if (order.returnScheduled) {
      console.log('Return already scheduled for this order.');

      // Increase the maxBookings of the previous slot
      const previousReturnEntry = await PickupTime.findOne({
        location: order.returnLocation.toLowerCase(),
        day: order.returnDate.toLocaleString('en-US', { weekday: 'long' }).toLowerCase(),
      });

      if (previousReturnEntry) {
        const previousSlot = previousReturnEntry.timeSlots.find(slot => slot.time === order.returnTime);
        if (previousSlot) {
          previousSlot.maxBookings += 1;
          await previousReturnEntry.save();
        }
      }

      // Decrease the maxBookings of the new slot
      timeSlot.maxBookings -= 1;
      await returnEntry.save();

      // Update the order with new return details
      order.returnDate = formattedReturnDate;
      order.returnTime = returnTime;
      order.returnLocation = normalizedLocation;
      order.status = 'Scheduled Return';
      await order.save();

      // Send a rescheduling confirmation email with order summary
      await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: email,
        subject: 'Return Rescheduling Confirmation',
        html: `
    <div style="font-family: Arial, sans-serif; background-color: #f9f9f9; padding: 20px; border-radius: 8px; max-width: 600px; margin: 0 auto; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
      <!-- Header Section -->
      <div style="text-align: center; padding-bottom: 20px; border-bottom: 1px solid #e0e0e0;">
        <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/6/6d/SamskritBharati_Nehal.jpg/800px-SamskritBharati_Nehal.jpg" alt="Samskrita Bharati Logo" style="max-width: 150px; margin-bottom: 10px;" />
        <h1 style="font-size: 24px; color: #4CAF50; margin: 0;">Samskrita Bharati</h1>
      </div>

      <!-- Content Section -->
      <div style="padding: 20px;">
        <h2 style="font-size: 20px; color: #333333;">Return Rescheduling Confirmation</h2>
        <p style="font-size: 16px; color: #666666; line-height: 1.5;">
          Your return has been successfully rescheduled to:
        </p>
        <ul style="font-size: 16px; color: #333333; list-style: none; padding: 0;">
          <li><strong>Date:</strong> ${formattedReturnDate.toDateString()}</li>
          <li><strong>Time:</strong> ${returnTime}</li>
          <li><strong>Location:</strong> ${returnLocation}</li>
        </ul>

        <h3 style="font-size: 18px; color: #333333; margin-top: 20px;">Order Summary</h3>
        <p style="font-size: 16px; color: #333333; margin: 5px 0;"><strong>Customer Name:</strong> ${order.customerDetails.firstName} ${order.customerDetails.lastName}</p>
        <p style="font-size: 16px; color: #333333; margin: 5px 0;"><strong>Phone Number:</strong> ${order.customerDetails.phoneNumber}</p>
        <p style="font-size: 16px; color: #333333; margin: 5px 0;"><strong>Items:</strong></p>
        <ul style="font-size: 16px; color: #333333; padding-left: 20px;">
          ${generateOrderSummary(order)}
        </ul>
        <p style="font-size: 16px; color: #666666; margin-top: 20px;">
          Please bring a valid photo ID for verification.
        </p>
        <p style="font-size: 16px; color: #666666; margin-top: 20px;">
          Thank you for choosing our service!
        </p>
      </div>

      <!-- Footer Section -->
      <div style="text-align: center; font-size: 14px; color: #aaaaaa; margin-top: 20px;">
        <p>© 2024 Samskrita Bharati. All rights reserved.</p>
        <p>Visit us at <a href="https://samskritabharati.onrender.com" style="color: #4CAF50; text-decoration: none;">samskritabharati.org</a></p>
      </div>
    </div>
  `,
      });


      console.log('Rescheduling email sent successfully');
      return res.status(200).json({ message: 'Return rescheduled successfully', order });
    }

    // Handle the case where return is not yet scheduled
    timeSlot.maxBookings -= 1;
    await returnEntry.save();

    // Update the order with new return details
    order.returnDate = formattedReturnDate;
    order.returnTime = returnTime;
    order.returnLocation = normalizedLocation;
    order.returnScheduled = true;
    order.status = 'Scheduled Return';
    await order.save();

    // Send a scheduling confirmation email with order summary
    // Send a scheduling confirmation email with order summary
await transporter.sendMail({
  from: process.env.EMAIL_USER,
  to: email,
  subject: 'Return Confirmation',
  html: `
    <div style="font-family: Arial, sans-serif; background-color: #f9f9f9; padding: 20px; border-radius: 8px; max-width: 600px; margin: 0 auto; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
      <!-- Header Section -->
      <div style="text-align: center; padding-bottom: 20px; border-bottom: 1px solid #e0e0e0;">
        <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/6/6d/SamskritBharati_Nehal.jpg/800px-SamskritBharati_Nehal.jpg" alt="Samskrita Bharati Logo" style="max-width: 150px; margin-bottom: 10px;" />
        <h1 style="font-size: 24px; color: #4CAF50; margin: 0;">Samskrita Bharati</h1>
      </div>

      <!-- Content Section -->
      <div style="padding: 20px;">
        <h2 style="font-size: 20px; color: #333333;">Return Confirmation</h2>
        <p style="font-size: 16px; color: #666666; line-height: 1.5;">
          Your return has been successfully scheduled for:
        </p>
        <ul style="font-size: 16px; color: #333333; list-style: none; padding: 0;">
          <li><strong>Date:</strong> ${formattedReturnDate.toDateString()}</li>
          <li><strong>Time:</strong> ${returnTime}</li>
          <li><strong>Location:</strong> ${returnLocation}</li>
        </ul>

        <h3 style="font-size: 18px; color: #333333; margin-top: 20px;">Order Summary</h3>
        <p style="font-size: 16px; color: #333333; margin: 5px 0;"><strong>Customer Name:</strong> ${order.customerDetails.firstName} ${order.customerDetails.lastName}</p>
        <p style="font-size: 16px; color: #333333; margin: 5px 0;"><strong>Phone Number:</strong> ${order.customerDetails.phoneNumber}</p>
        <p style="font-size: 16px; color: #333333; margin: 5px 0;"><strong>Items:</strong></p>
        <ul style="font-size: 16px; color: #333333; padding-left: 20px;">
          ${generateOrderSummary(order)}
        </ul>
        <p style="font-size: 16px; color: #666666; margin-top: 20px;">
          Thank you for choosing our service!
        </p>
      </div>

      <!-- Footer Section -->
      <div style="text-align: center; font-size: 14px; color: #aaaaaa; margin-top: 20px;">
        <p>© 2024 Samskrita Bharati. All rights reserved.</p>
        <p>Visit us at <a href="https://samskritabharati.onrender.com" style="color: #4CAF50; text-decoration: none;">samskritabharati.org</a></p>
      </div>
    </div>
  `,
});


    console.log('Scheduling email sent successfully');
    res.status(200).json({ message: 'Return scheduled successfully and email sent', order });
  } catch (error) {
    console.error('Error scheduling return:', error);
    res.status(500).json({ error: 'Failed to schedule return.' });
  }
});

export default router;