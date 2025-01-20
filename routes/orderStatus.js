import express from 'express';
import PendingOrder from '../models/PendingOrder.js';

const router = express.Router();

router.get('/status', async (req, res) => {
  const { orderId, email } = req.query;

  if (!orderId || !email) {
    return res.status(400).json({ error: 'Order ID and email are required' });
  }

  try {
    const order = await PendingOrder.findOne({
      _id: orderId,
      userEmail: email,
    });

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    return res.json({ status: order.status });
  } catch (error) {
    console.error('Error fetching order status:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
