const express = require('express');
const mongoose = require('mongoose');
const Order = require('../../models/Order');
const Product = require('../../models/ProductS');
const Payment = require('../../models/Payment');
const router = express.Router();
const auth = require('../../middleware/auth');
const isAdmin = require('../../middleware/isAdmin');

// Get all payments (Admin only)
router.get('/', auth, isAdmin, async (req, res) => {
  try {
    const payments = await Payment.find()
      .populate('userId', 'email name')  
      .populate('orderId', 'orderNumber totalAmount items')  
      .exec();
    res.status(200).json(payments);
  } catch (err) {
    console.error('Error fetching payments:', err);
    res.status(500).json({ message: 'Error fetching payments' });
  }
});

// Get Payment Details by ID
router.get('/:paymentId', auth, isAdmin, async (req, res) => {
  const { paymentId } = req.params;
  const userId = req.user.id;

  try {
    const payment = await Payment.findById(paymentId)
      .populate('orderId')   // Correct field
      .populate('userId')    // Correct field
      .exec();

    if (!payment) {
      return res.status(404).json({ message: 'Payment not found.' });
    }

    // Allow only the owner OR admin to view the payment
    // if (payment.userId._id.toString() !== userId.toString() && !req.user.isAdmin) {
    //   return res.status(403).json({ message: 'You are not authorized to view this payment.' });
    // }

    res.status(200).json({ payment });
  } catch (err) {
    console.error('Error fetching payment:', err);
    res.status(500).json({ message: 'Something went wrong while fetching payment details.' });
  }
});

// Delete a payment (Admin only)
router.delete('/:paymentId', auth, isAdmin, async (req, res) => {
  const { paymentId } = req.params;

  try {
    const payment = await Payment.findByIdAndDelete(paymentId);

    if (!payment) {
      return res.status(404).json({ message: 'Payment not found' });
    }

    res.status(200).json({ message: 'Payment deleted successfully' });
  } catch (err) {
    console.error('Error deleting payment:', err);
    res.status(500).json({ message: 'Error deleting payment' });
  }
});

module.exports = router;
