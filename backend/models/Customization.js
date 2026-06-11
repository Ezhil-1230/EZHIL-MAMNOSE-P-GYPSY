const mongoose = require('mongoose');

const customDesignOrderSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  designImagePath: { type: String }, 
  totalPrice: { type: Number, required: true },
  items: [{
    designId: String,
    cost: Number,
    position: { left: Number, top: Number, scaleX: Number, scaleY: Number },
  }],
  createdAt: { type: Date, default: Date.now },
  status: { type: String, default: 'Pending' },
});

module.exports = mongoose.model('OldCustomDesignOrder', customDesignOrderSchema);