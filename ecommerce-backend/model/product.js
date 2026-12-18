const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema({
  seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  description: { type: String, required: false },
  price: { type: Number, required: true },
  image: { type: String, required: false },
  images: { type: [String], required: true, default: [] },
  category: { type: String, required: true },
  stock: { type: Number, required: true, default: 0 },
  quantitySold :{ type: Number, required: true, default: 0 },
  rating: {
    stars: { type: Number, default: 0 },
    stock: { type: Number, default: 0 }
  },

  reviews : [{
    review :{type : mongoose.Schema.Types.ObjectId,ref : 'Review',required : true},
    totalReview : {type : Number, default : 0}
  }],

  reports:[{
    type : mongoose.Schema.Types.ObjectId,
    ref : 'Report',
  }]

}, { timestamps: true });

ProductSchema.index({ name: 1 })
ProductSchema.index({ category: 1 })
ProductSchema.index({ category: 1, createdAt: -1 })
ProductSchema.index({ seller: 1, createdAt: -1 })
ProductSchema.index({ createdAt: -1 })
ProductSchema.index({ price: 1 })
ProductSchema.index({ 'rating.stars': -1 })

module.exports = mongoose.model('Product', ProductSchema);