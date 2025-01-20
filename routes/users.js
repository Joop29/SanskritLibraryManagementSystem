import { Router } from 'express';
import bcrypt from 'bcryptjs';
const { genSalt, hash, compare } = bcrypt;
import { randomBytes } from 'crypto';
import multer, { diskStorage } from 'multer';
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

router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: 'Email already exists' });
    }

    const salt = await genSalt(10);
    const hashedPassword = await hash(password, salt);
    const verificationToken = randomBytes(20).toString('hex');

    const newUser = new User({
      name,
      email,
      password: hashedPassword,
      verificationToken,
      verified: false,
    });

    await newUser.save();
    const baseUrl = req.protocol + '://' + req.get('host');
    const verificationUrl = `${baseUrl}/api/users/verify/${verificationToken}`;

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: newUser.email,
      subject: 'Verify your email',
      html: `
        <div style="font-family: Arial, sans-serif; background-color: #f9f9f9; padding: 20px; border-radius: 8px; max-width: 600px; margin: 0 auto; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
          <!-- Header Section -->
          <div style="text-align: center; padding-bottom: 20px; border-bottom: 1px solid #e0e0e0;">
            <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/6/6d/SamskritBharati_Nehal.jpg/800px-SamskritBharati_Nehal.jpg" alt="Samskrita Bharati Logo" style="max-width: 150px; margin-bottom: 10px;" />
            <h1 style="font-size: 24px; color: #4CAF50; margin: 0;">Samskrita Bharati</h1>
          </div>
    
          <!-- Content Section -->
          <div style="padding: 20px; text-align: center;">
            <h2 style="font-size: 20px; color: #333333;">Verify Your Account</h2>
            <p style="font-size: 16px; color: #666666; line-height: 1.5; margin: 10px 0 20px;">
              Namaste! Thank you for joining Samskrita Bharati. Please click the button below to verify your email address.
            </p>
            <a href="${verificationUrl}" style="display: inline-block; padding: 12px 24px; font-size: 16px; color: #ffffff; background-color: #4CAF50; text-decoration: none; border-radius: 5px;">Verify Account</a>
            <p style="font-size: 14px; color: #666666; margin-top: 20px;">
              If you did not request this email, you can safely ignore it.
            </p>
          </div>
    
          <!-- Footer Section -->
          <div style="text-align: center; font-size: 14px; color: #aaaaaa; margin-top: 20px;">
            <p>© 2024 Samskrita Bharati. All rights reserved.</p>
            <p>Visit us at <a href="https://samskritabharati.onrender.com" style="color: #4CAF50; text-decoration: none;">samskritabharati.onrender.com</a></p>
          </div>
        </div>
      `,
    });
    

    res.status(201).json({ message: 'Registration successful! Please check your email to verify your account.' });
  } catch (error) {
    res.status(400).json({ error: 'Error: ' + error.message });
  }
});

router.get('/verify/:token', async (req, res) => {
  try {
    const user = await User.findOne({ verificationToken: req.params.token });

    if (!user) {
      return res.status(400).send('Invalid or expired verification link.');
    }

    user.verified = true;
    user.verificationToken = '';
    await user.save();

    res.redirect('/verification-success');
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ error: 'User not found.' });
    }

    const passwordMatch = await compare(password, user.password);
    if (!passwordMatch) {
      return res.status(401).json({ error: 'Invalid password.' });
    }

    if (!user.verified) {
      return res.status(403).json({ error: 'Please verify your email to log in.' });
    }

    user.loginAttempts = 0;
    user.lastLoggedIn = new Date();
    await user.save();

    // Email notification for login
    const baseUrl = req.protocol + '://' + req.get('host');
    const changePasswordUrl = `${baseUrl}/change-password`;

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: user.email,
      subject: 'Login Notification',
      html: `
        <div style="font-family: Arial, sans-serif; background-color: #f9f9f9; padding: 20px; border-radius: 8px; max-width: 600px; margin: 0 auto; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
          <!-- Header Section -->
          <div style="text-align: center; padding-bottom: 20px; border-bottom: 1px solid #e0e0e0;">
            <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/6/6d/SamskritBharati_Nehal.jpg/800px-SamskritBharati_Nehal.jpg" alt="Samskrita Bharati Logo" style="max-width: 150px; margin-bottom: 10px;" />
            <h1 style="font-size: 24px; color: #4CAF50; margin: 0;">Samskrita Bharati</h1>
          </div>
          
          <!-- Content Section -->
          <div style="padding: 20px; text-align: center;">
            <h2 style="font-size: 20px; color: #333333;">Login Alert</h2>
            <p style="font-size: 16px; color: #666666; line-height: 1.5; margin: 10px 0 20px;">
              Namaste! Someone just logged into your Samskrita Bharati account. If this was you, you can ignore this message. If not, we recommend you change your password immediately to secure your account.
            </p>
            <a href="${changePasswordUrl}" style="display: inline-block; padding: 12px 24px; font-size: 16px; color: #ffffff; background-color: #FF5733; text-decoration: none; border-radius: 5px;">Change Password</a>
            <p style="font-size: 14px; color: #666666; margin-top: 20px;">
              If the button doesn't work, use this link:
            </p>
            <p style="word-wrap: break-word; font-size: 14px; color: #666666;">${changePasswordUrl}</p>
            <p style="font-size: 14px; color: #666666; margin-top: 20px;">
              If you did not log in, we strongly recommend updating your password to prevent unauthorized access.
            </p>
          </div>
          
          <!-- Footer Section -->
          <div style="text-align: center; font-size: 14px; color: #aaaaaa; margin-top: 20px;">
            <p>© 2024 Samskrita Bharati. All rights reserved.</p>
            <p>Visit us at <a href="https://samskritabharati.onrender.com" style="color: #4CAF50; text-decoration: none;">samskritabharati.onrender.com</a></p>
          </div>
        </div>
      `,
    });

    res.json({
      _id: user._id,
      authenticated: true,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/logout', async (req, res) => {
  const { email } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    user.LoggedIn = false;
    await user.save();

    res.json({ message: 'Logged out successfully.' });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({ error: 'Server error during logout.' });
  }
});

router.post('/change-password', async (req, res) => {
  const { email, oldPassword, newPassword } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found." });
    }
    
    const passwordIsValid = await compare(oldPassword, user.password);
    if (!passwordIsValid) {
      return res.status(401).json({ success: false, message: "Incorrect old password." });
    }

    const salt = await genSalt(10);
    const hashedNewPassword = await hash(newPassword, salt);
    
    user.password = hashedNewPassword;
    let message = "Password changed successfully.";
    if (user.isLocked) {
      user.isLocked = false;
      user.loginAttempts = 0;
      message += " Your account is now unlocked.";
    }
    await user.save();

    res.json({ success: true, message: message });
  } catch (error) {
    console.error('Change Password Error:', error);
    res.status(500).json({ success: false, message: "Failed to change password due to technical issues." });
  }
});

router.post('/forgot-password', async (req, res) => {
  const { email } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.json({ message: "If an account with that email exists, we've sent a link to reset your password." });
    }

    const resetToken = randomBytes(20).toString('hex');
    user.resetPasswordToken = resetToken;
    user.resetPasswordExpires = Date.now() + 3600000;
    await user.save();

    const baseUrl = `${req.protocol}://${req.get('host')}`;

    const resetUrl = `${baseUrl}/reset-password/${resetToken}`;

    await transporter.sendMail({
      to: user.email,
      from: process.env.EMAIL_USER,
      subject: 'Password Reset Request',
      html: `
        <div style="font-family: Arial, sans-serif; background-color: #f9f9f9; padding: 20px; border-radius: 8px; max-width: 600px; margin: 0 auto; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
          <!-- Header Section -->
          <div style="text-align: center; padding-bottom: 20px; border-bottom: 1px solid #e0e0e0;">
            <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/6/6d/SamskritBharati_Nehal.jpg/800px-SamskritBharati_Nehal.jpg" alt="Samskrita Bharati Logo" style="max-width: 150px; margin-bottom: 10px;" />
            <h1 style="font-size: 24px; color: #4CAF50; margin: 0;">Samskrita Bharati</h1>
          </div>
    
          <!-- Content Section -->
          <div style="padding: 20px; text-align: center;">
            <h2 style="font-size: 20px; color: #333333;">Password Reset Request</h2>
            <p style="font-size: 16px; color: #666666; line-height: 1.5; margin: 10px 0 20px;">
              You are receiving this email because you (or someone else) have requested to reset the password for your account.
            </p>
            <p style="font-size: 16px; color: #666666; line-height: 1.5; margin: 10px 0 20px;">
              Please click the button below or copy and paste the following link into your browser to complete the process:
            </p>
            <a href="${resetUrl}" style="display: inline-block; padding: 12px 24px; font-size: 16px; color: #ffffff; background-color: #4CAF50; text-decoration: none; border-radius: 5px;">Reset Password</a>
            <p style="font-size: 14px; color: #666666; margin-top: 20px;">If the button doesn't work, use this link:</p>
            <p style="word-wrap: break-word; font-size: 14px; color: #666666;">${resetUrl}</p>
            <p style="font-size: 14px; color: #666666; margin-top: 20px;">
              If you did not request this, you can safely ignore this email and your password will remain unchanged.
            </p>
          </div>
    
          <!-- Footer Section -->
          <div style="text-align: center; font-size: 14px; color: #aaaaaa; margin-top: 20px;">
            <p>© 2024 Samskrita Bharati. All rights reserved.</p>
            <p>Visit us at <a href="https://samskritabharati.onrender.com" style="color: #4CAF50; text-decoration: none;">samskritabharati.onrender.com</a></p>
          </div>
        </div>
      `,
    });
    
    res.json({ message: "If an account with that email exists, we've sent a link to reset your password." });
  } catch (error) {
    console.error('Forgot Password Error:', error);
    res.status(500).json({ message: "Error sending reset password email." });
  }
});

router.post('/contact', async (req, res) => {
  const { name, email, message } = req.body;

  const mailOptions = {
    from: email,
    to: process.env.EMAIL_USER,
    subject: `Message from ${name}`,
    html: `<p>You have a new message from your Samskrita Bharati website contact form.</p>
           <p><strong>Name:</strong> ${name}</p>
           <p><strong>Email:</strong> ${email}</p>
           <p><strong>Message:</strong> ${message}</p>`
  };

  transporter.sendMail(mailOptions, (error, info) => {
    if (error) {
      console.log(error);
      res.status(500).json({ message: "Internal Server Error" });
    } else {
      console.log('Email sent: ' + info.response);
      res.status(200).json({ message: "Message sent successfully" });
    }
  });
});

router.post('/reset-password', async (req, res) => {
  const { token, password } = req.body;

  try {
    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ message: "Password reset token is invalid or has expired." });
    }

    const salt = await genSalt(10);
    const hashedPassword = await hash(password, salt);

    user.password = hashedPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    res.json({ message: "Your password has been successfully reset." });
  } catch (error) {
    console.error('Error resetting password:', error);
    res.status(500).json({ message: "Internal server error" });
  }
});

router.get('/getUserData', async (req, res) => {
  const { email } = req.query;

  if (!email) {
    return res.status(400).json({ error: 'Email is required' });
  }

  try {
    const user = await User.findOne({ email }).select('_id name email profileImage lastLoggedIn');
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    console.error('Error fetching user data:', error);
    res.status(500).json({ error: 'Server error' });
  }
});


// Profile image upload route
const storage = diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage });

router.post('/upload-profile-image', upload.single('image'), async (req, res) => {
  const { userId } = req.body;
  if (!userId || !req.file) {
    return res.status(400).json({ error: 'User ID or file is missing' });
  }

  try {
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: 'User not found' });
    user.profileImage = `/uploads/${req.file.filename}`;
    await user.save();
    res.json({ message: 'Profile image uploaded successfully', imageUrl: user.profileImage });
  } catch (error) {
    console.error('Error uploading profile image:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/updateUserData', async (req, res) => {
  const { userId, name, email } = req.body;

  // Ensure necessary data is present
  if (!userId || !name || !email) {
    return res.status(400).json({ error: 'User ID, name, and email are required.' });
  }

  try {
    // Check if the new email is already taken by another user
    const existingUser = await User.findOne({ email });
    if (existingUser && existingUser._id.toString() !== userId) {
      return res.status(400).json({ error: 'Email is already in use by another account. Please choose a different email address.' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // If the email is being changed, handle verification and update across all collections
    if (user.email !== email) {
      const oldEmail = user.email;
      user.newEmail = email;
      user.verificationToken = randomBytes(20).toString('hex');

      await user.save();

      // Send verification email
      const baseUrl = req.protocol + '://' + req.get('host');
      const verificationUrl = `${baseUrl}/api/users/verify-email-change/${user.verificationToken}`;

      await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: email,
        subject: 'Verify your new email address',
        html: `Please verify your new email address by clicking here: <a href="${verificationUrl}">${verificationUrl}</a>`,
      });

      // Update email in other collections (Cart and PendingOrder)
      await Cart.updateMany({ userEmail: oldEmail }, { userEmail: email });
      await PendingOrder.updateMany({ userEmail: oldEmail }, { userEmail: email });

      return res.json({
        message: 'Verification email sent. Please verify your new email address. Email updated in all relevant databases.',
      });
    }

    // If only the name is being updated
    user.name = name;
    await user.save();

    return res.json({
      message: 'User data updated successfully.',
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Error updating user data:', error);
    return res.status(500).json({ error: 'An error occurred while updating user data.' });
  }
});


router.get('/verify-email-change/:token', async (req, res) => {
  const { token } = req.params;

  try {
    const user = await User.findOne({ verificationToken: token });
    if (!user) {
      return res.status(400).json({ error: 'Invalid or expired verification token.' });
    }

    // Update user's email after successful verification
    user.email = user.newEmail;
    user.newEmail = undefined;
    user.verificationToken = undefined; // Clear verification token

    await user.save();

    // Get the base URL dynamically
    const baseUrl = req.protocol + '://' + req.get('host');
    const verificationSuccessUrl = `${baseUrl}/verification-success`;
    return res.redirect(verificationSuccessUrl); // Redirect to verification success page dynamically

  } catch (error) {
    console.error('Error verifying email:', error);

    // Get the base URL dynamically for failure page
    const baseUrl = req.protocol + '://' + req.get('host');
    const verificationFailedUrl = `${baseUrl}/verification-failed`;
    return res.redirect(verificationFailedUrl); // Redirect to verification failed page dynamically
  }
});



export default router;