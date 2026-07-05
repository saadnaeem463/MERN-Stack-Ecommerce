const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: false },
  price: { type: Number, required: true },
  image: { type: String, required: false },
  images: { type: [String], required: true, default: [] },
  category: { type: String, required: true },
  stock: { type: Number, required: true, default: 0 },
  rating: {
    stars: { type: Number, default: 0 },
    stock: { type: Number, default: 0 }
  },
  
      deliveryOption : {
          type : mongoose.Schema.Types.ObjectId,
          ref : 'DeliveryOptions',
          default : {}
      }
});

module.exports = mongoose.model('Product', ProductSchema);