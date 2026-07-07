const mongoose = require('mongoose')

const CartItemSchema = new mongoose.Schema({
  products: [{
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    quantity: { type: Number, default: 1 },
    deliveryOption: { type: String, default: '1' },
    price : {type : Number,default : 0}
  }]
})

module.exports = mongoose.model('CartItem', CartItemSchema)