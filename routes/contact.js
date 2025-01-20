import express from 'express';
import nodemailer from 'nodemailer';

const router = express.Router();

// POST endpoint for the contact form
router.post('/', async (req, res) => {
  const { name, email, message } = req.body;

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS 
    }
  });

  const mailOptions = {
    from: email,
    to: process.env.EMAIL_USER,  // Where you want to receive the message
    subject: 'New Contact Us Message',
    text: `You have a new message from ${name} (${email}):\n\n${message}`
  };

  try {
    await transporter.sendMail(mailOptions);
    res.status(200).json({ message: 'Message sent successfully!' });
  } catch (error) {
    console.error('Error sending email:', error);
    res.status(500).json({ message: 'There was an error sending the message.' });
  }
});

export default router;
