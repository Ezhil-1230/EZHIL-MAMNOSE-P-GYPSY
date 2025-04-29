// routes/customDesigns.js
const express = require('express');
const router = express.Router();
const CustomDesignOrder = require('../models/CustomDesignOrder');
const authMiddleware = require('../middleware/auth'); // Middleware to verify JWT token

// Save custom design order
router.post('/save-order', authMiddleware, async (req, res) => {
  try {
    const { canvasState, totalPrice, items } = req.body;
    const userId = req.user.id; // From auth middleware

    // Create a new order
    const order = new CustomDesignOrder({
      userId,
      canvasState,
      totalPrice,
      items,
      createdAt: new Date(),
      status: 'Pending',
    });

    await order.save();

    res.status(201).json({ orderId: order._id, message: 'Order saved successfully' });
  } catch (error) {
    console.error('Error saving order:', error);
    res.status(500).json({ message: 'Failed to save order' });
  }
});

module.exports = router;