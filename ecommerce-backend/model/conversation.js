const mongoose = require('mongoose')

const ConversationSchema = new mongoose.Schema({
  buyer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  seller: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product' // optional context — which listing this chat is about
  }
}, {
  timestamps: true
})

// one conversation per buyer+seller+product combo, so re-clicking "Message seller" reuses the same thread
ConversationSchema.index({ buyer: 1, seller: 1, product: 1 }, { unique: true })

module.exports = mongoose.model('Conversation', ConversationSchema)