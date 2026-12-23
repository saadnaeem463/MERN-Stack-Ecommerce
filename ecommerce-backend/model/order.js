const mongoose = require('mongoose')

const OrderSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  // Use a sub-schema for items so each item gets its own timestamps
  items: [
    new mongoose.Schema(
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Product',
          required: true,
        },
        name: { type: String, required: true },
        image: { type: String },
        quantity: { type: Number, required: true, default: 1 },
        price: { type: Number, required: true, default: 0 },
        deliveryOption: { type: String, default: '1' },
        estimatedDeliveryDate: { type: Date },
          status: {
          type: String,
          enum: ['pending','delivered'],
          default: 'pending',
        },
      },
      { timestamps: true }
    ),
  ],
  totalItems: { type: Number, required: true, default: 0 },
  productCost: { type: Number, required: true, default: 0 },
  shippingCost: { type: Number, required: true, default: 0 },
  tax: { type: Number, required: true, default: 0 },
  totalCostBeforeTax: { type: Number, required: true, default: 0 },
  totalCostAfterTax: { type: Number, required: true, default: 0 },
  status: {
    type: String,
    enum: ['pending','delivered'],
    default: 'pending',
  },
  address: {
    houseNo: { type: String },
    street: { type: String },
    city: { type: String },
  }
}, {
  timestamps: true,
})

OrderSchema.index({ user: 1, createdAt: -1 })

module.exports = mongoose.model('Orders', OrderSchema)