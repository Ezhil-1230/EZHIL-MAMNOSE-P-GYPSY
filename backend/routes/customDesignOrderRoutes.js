const express = require('express');
const router = express.Router();
const CustomDesignOrder = require('../models/CustomDesignOrder');
const authenticateToken = require('../middleware/authenticateToken');
const Users = require('../models/Users');

// ── User: Submit a custom design for approval ──
router.post('/submit', authenticateToken, async (req, res) => {
  console.log('Received body:', {
    jewelryType: req.body.jewelryType,
    originalPrice: req.body.originalPrice,
    totalPrice: req.body.totalPrice,
  });

    try {
    const {
      jewelryType, canvasImage, items,
      stringName, closureName, size, sizeUnit,
      originalPrice, designName,
    } = req.body;

    if (!jewelryType || !canvasImage || !originalPrice) {
      return res.status(400).json({ message: 'Missing required fields' });
    }
     const imageSizeBytes = Buffer.byteLength(canvasImage, 'utf8');
    if (imageSizeBytes > 10 * 1024 * 1024) {
      return res.status(400).json({ message: 'Design image is too large. Please reduce elements and try again.' });
    }

    const order = new CustomDesignOrder({
      userId: req.user.id,
      jewelryType,
      designName: designName || `Custom ${jewelryType} - ${new Date().toLocaleDateString()}`,
      canvasImage,
      items: items || [],
      stringName,
      closureName,
      size,
      sizeUnit,
      originalPrice,
      finalPrice: originalPrice, // default same as original
      status: 'pending',
    });

    console.log('Saving order:', {
  userId: req.user.id,
  jewelryType,
  originalPrice,
  finalPrice: originalPrice,
});
    await order.save();
    res.status(201).json({ success: true, message: 'Design submitted for approval!', order });
  } catch (err) {
    console.error('Submit error:', err);
    res.status(500).json({ message: 'Internal Server Error', error: err.message });
  }
});

// ── User: Get my custom design orders ──
router.get('/my-designs', authenticateToken, async (req, res) => {
  try {
    const designs = await CustomDesignOrder.find({ userId: req.user.id }).sort({ submittedAt: -1 });
    res.json({ success: true, designs });
  } catch (err) {
    res.status(500).json({ message: 'Internal Server Error', error: err.message });
  }
});

// ── Admin: Get all custom design orders ──
router.get('/admin/all', authenticateToken, async (req, res) => {
  console.log('Admin all route hit, user:', req.user); 
  try {
    const designs = await CustomDesignOrder.find()
      .populate('userId', 'name email')
      .sort({ submittedAt: -1 });
    res.json({ success: true, designs });
  } catch (err) {
    console.error('Admin all error:', err.message);
    res.status(500).json({ message: 'Internal Server Error', error: err.message });
  }
});

// ── Admin: Approve / Reject a design + optionally update price ──
router.put('/admin/review/:id', authenticateToken, async (req, res) => {
  try {
    const { status, finalPrice, adminNote } = req.body;

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Status must be approved or rejected' });
    }

    const update = {
      status,
      adminNote: adminNote || '',
      reviewedAt: new Date(),
    };

    if (finalPrice !== undefined && finalPrice !== null) {
      update.finalPrice = parseFloat(finalPrice);
    }

    const design = await CustomDesignOrder.findByIdAndUpdate(req.params.id, update, { new: true });

    if (!design) return res.status(404).json({ message: 'Design not found' });

    res.json({ success: true, message: `Design ${status}`, design });
  } catch (err) {
    res.status(500).json({ message: 'Internal Server Error', error: err.message });
  }
});

// ── Admin: Get single design ──
router.get('/admin/:id', authenticateToken, async (req, res) => {
  try {
    const design = await CustomDesignOrder.findById(req.params.id).populate('userId', 'name email');
    if (!design) return res.status(404).json({ message: 'Design not found' });
    res.json({ success: true, design });
  } catch (err) {
    res.status(500).json({ message: 'Internal Server Error', error: err.message });
  }
});

// Get canvas image for a specific user's custom design by productid range
router.get('/image-by-user/:userId', authenticateToken, async (req, res) => {
  try {
    const designs = await CustomDesignOrder.find({ userId: req.params.userId })
      .select('canvasImage designName submittedAt')
      .sort({ submittedAt: -1 });
    res.json({ success: true, designs });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;