const mongoose = require('mongoose');

const customDesignOrderSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  jewelryType: {
    type: String,
    required: true, // bracelet, anklet, neckpiece, earrings
  },
  designName: {
    type: String,
    default: function() {
      return `Custom ${this.jewelryType} - ${new Date().toLocaleDateString()}`;
    }
  },
  canvasImage: {
    type: String, // base64 PNG
    required: true,
  },
  items: [{
    designId: String,
    name: String,
    price: Number,
    qty: Number,
    total: Number,
  }],
  stringName: String,
  closureName: String,
  size: Number,
  sizeUnit: String,
  originalPrice: {
    type: Number,
    required: true,
  },
  finalPrice: {
    type: Number, // admin can update this
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending',
  },
  adminNote: {
    type: String,
    default: '',
  },
  submittedAt: {
    type: Date,
    default: Date.now,
  },
  reviewedAt: Date,
});

module.exports =
  mongoose.models.CustomDesignOrder ||
  mongoose.model('CustomDesignOrder', customDesignOrderSchema);