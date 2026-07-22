const Review = require('../model/review')
const Product = require('../model/product')
const {getIO}=require('../sockets/ioInstance')
const Notification=require('../model/notification')

exports.putReview = async (req, res) => {
  try {
    const productId = req.params.id
    const payload = typeof req.body.review === 'object' && req.body.review !== null ? req.body.review : req.body
    const { stars, review } = payload
    const userId = req?.session?.user?._id

    console.log('Review request:', {
      productId,
      body: req.body,
      normalizedPayload: payload,
      userId
    })

    if (!userId) {
      return res.status(401).json({ message: 'Authentication required' })
    }

    if (typeof stars !== 'number' || !review) {
      return res.status(400).json({ message: 'Invalid review payload' })
    }

    const product = await Product.findById(productId)
    if (!product) {
      return res.status(404).json({ message: 'Product not found' })
    }

    if(product.seller.toString()===userId.toString()){
      return res.status(442).json({ message: 'You cannot review your own product' })
    }

    // Prevent the same user from submitting more than one review per product.
    const existingReview = await Review.findOne({ product: productId, user: userId })
    if (existingReview) {
      return res.status(409).json({ message: 'You have already reviewed this product' })
    }

    const newReview = new Review({
      product: productId,
      user: userId,
      stars,
      review
    })

    await newReview.save()
    product.reviews.push({ review: newReview._id })

    const allReviews = await Review.find({ product: productId })
    const totalRatings = allReviews.length
    const avgStars = totalRatings > 0
      ? allReviews.reduce((sum, r) => sum + r.stars, 0) / totalRatings
      : 0

    product.rating.stars = Math.round(avgStars * 10) / 10
    product.rating.stock = totalRatings

    const notification=await Notification.create({
      recipient : product.seller,
      type : 'product_review',
      message : `user: ${userId} - gave review on your product : ${product.name}`,

    })
    
    const io=getIO()
    if(io){
      io.to(`user:${product.seller.toString()}`).emit('new_notification',notification)
    }

    await product.save()

    return res.status(200).json({ message: 'Review submitted', review: newReview })
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({ message: 'You have already reviewed this product' })
    }
    console.error('Review submission failed:', error?.stack || error)
    return res.status(500).json({ message: 'Failed to submit review' })
  }
}

exports.getReview = async (req, res) => {
  try {
    const productId = req.params.id
    const userId = req?.session?.user?._id?.toString()

    const product = await Product.findById(productId)
    if (!product) {
      return res.status(404).json({ message: 'Product not found' })
    }

    // Load all reviews newest-first, and populate the author name.
    const allReviews = await Review.find({ product: productId })
      .populate('user', 'firstName lastName')
      .sort({ createdAt: -1 })

    const normalized = allReviews.map((r) => ({
      id: r._id.toString(),
      userId: r.user?._id?.toString() || null,
      name: r.user
        ? `${r.user.firstName} ${r.user.lastName || ''}`.trim()
        : 'Anonymous',
      stars: r.stars,
      comment: r.review,
      date: r.createdAt,
    }))

    // If the current user already reviewed this product, keep their review separate
    // so the frontend can render it on top and still show remaining reviews below.
    let userReview = null
    let otherReviews = normalized
    if (userId) {
      const index = normalized.findIndex((r) => r.userId === userId)
      if (index !== -1) {
        userReview = normalized[index]
        otherReviews = normalized.filter((_, i) => i !== index)
      }
    }

    const total = normalized.length
    const starCounts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
    normalized.forEach((r) => {
      if (starCounts[r.stars] !== undefined) starCounts[r.stars]++
    })

    const breakdown = [5, 4, 3, 2, 1].map((stars) => ({
      stars,
      count: starCounts[stars],
      pct: total > 0 ? Math.round((starCounts[stars] / total) * 100) : 0,
    }))

    const average = total > 0
      ? Math.round((normalized.reduce((sum, r) => sum + r.stars, 0) / total) * 10) / 10
      : 0

    return res.status(200).json({
      userReview,
      data: otherReviews,
      summary: { average, total, breakdown },
      hasUserReviewed: Boolean(userReview),
    })
  } catch (error) {
    console.error('Review submission failed:', error)
    return res.status(500).json({ message: 'Failed to submit review' })
  }
}