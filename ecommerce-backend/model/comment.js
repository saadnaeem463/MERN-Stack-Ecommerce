const mongoose = require('mongoose');

const CommentSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  stars: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },
  comment: {
    type: String,
    required: true,
    trim: true,
    maxlength: 1000
  }
}, {
  timestamps: true
});

// Prevent the same user from reviewing the same product twice
CommentSchema.index({ product: 1, user: 1 }, { unique: true });

// Speeds up "get all reviews for this product, newest first"
CommentSchema.index({ product: 1, createdAt: -1 });

module.exports = mongoose.model('Comment', CommentSchema);