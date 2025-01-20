import express from 'express';
import PendingOrder from '../models/PendingOrder.js';

const router = express.Router();

router.get('/user-orders', async (req, res) => {
    const { userEmail, status } = req.query; // Added 'status' to query parameters
    
    if (!userEmail) {
      console.log("User email is missing in the request.");
      return res.status(400).json({ error: 'User email is required' });
    }
    
    try {
      console.log("Fetching orders for user email:", userEmail);
      
      // Construct the query object
      const query = { userEmail };
      
      if (status) {
        query.status = status;
      }
      
      const orders = await PendingOrder.find(query).populate('items');
      
      if (orders.length === 0) {
        console.log("No orders found for this user.");
      } else {
        console.log("Orders found:", orders);
      }
      
      res.status(200).json(orders);
    } catch (error) {
      console.error('Error fetching user orders:', error);
      res.status(500).json({ error: 'Failed to fetch user orders' });
    }
  });

  
export default router;
