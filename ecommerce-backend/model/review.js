const mongoose = require('mongoose');

const ReviewSchema = new mongoose.Schema({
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
  review: {
    type: String,
    required: true,
    trim: true,
    maxlength: 1000
  }
}, {
  timestamps: true
});

// If you want user review ordering, keep this index
ReviewSchema.index({ user: 1, createdAt: -1 });
ReviewSchema.index({ product: 1, user: 1 }, { unique: true });

module.exports = mongoose.model('Review', ReviewSchema);