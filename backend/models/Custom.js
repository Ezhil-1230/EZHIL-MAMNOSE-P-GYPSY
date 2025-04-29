/*const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const customDesignSchema = new Schema({
  name: {
    type: String,
    required: true,  
  },
  image: {
    type: String,
    required: true,  
  },
  description: {
    type: String,
    required: false,  
  },
  createdAt: {
    type: Date,
    default: Date.now,  
  },
});

const CustomDesign = mongoose.model('CustomDesign', customDesignSchema);

module.exports = CustomDesign;
*/
const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const customDesignSchema = new Schema({
  name: {
    type: String,
    required: true,  
  },
  image: {
    type: String,
    required: true,  
  },
  description: {
    type: String,
    required: false, 
  },
  price: {
    type: Number,
    required: true,  
  },
  priceMultiplier: {
    type: Number,
    default: 1,  
  },
  category: {
    type: [String],  
    required: true,  
    enum: ['Beads', 'Pendants', 'Charms', 'Closures', 'Strings', 'Dollar'],  
  },
  type: {
    type: String,
    required: false,  
  },
  size: {
    type: String,
    required: false,  
  },
  material: {
    type: String,
    required: false,  
  },
  createdAt: {
    type: Date,
    default: Date.now,  
  },
});

const CustomDesign = mongoose.model('CustomDesign', customDesignSchema);

module.exports = CustomDesign;
