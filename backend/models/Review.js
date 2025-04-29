const mongoose = require('mongoose');


const ReviewSchema = new mongoose.Schema({
  userid: {
     type: mongoose.Schema.Types.ObjectId,
     ref: 'User', 
     required: true,
   },
  productid: {
    type: Number,
    ref: 'Product',  
    required: true,
  },
  reviewText: {
    type: String,
    required: true,
  },
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5,  
  },
  status: {
    type: Boolean,
    default: true,  
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Review', ReviewSchema);
