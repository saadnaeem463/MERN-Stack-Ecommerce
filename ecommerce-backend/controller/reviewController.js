const Review = require('../model/review')
const Product = require('../model/product')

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

    console.log('Product found, reviews array type:', Array.isArray(product.reviews))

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

    const userId = req?.session?.user?._id

    const product = await Product.findById(productId).populate({
      path: 'reviews.review',
      populate: { path: 'user', select: 'firstName lastName' }
    })
    if (!product) {
      return res.status(404).json({ message: 'Product not found' })
    }

    const data = product.reviews
      .filter(r => r.review) // guard against dangling refs
      .map(r => ({
        name: r.review.user
          ? `${r.review.user.firstName} ${r.review.user.lastName || ''}`.trim()
          : 'Anonymous',
        stars: r.review.stars,
        comment: r.review.review,
        date: r.review.createdAt,
      }))

    const total = data.length
    const starCounts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
    data.forEach(r => {
      if (starCounts[r.stars] !== undefined) starCounts[r.stars]++
    })

    const breakdown = [5, 4, 3, 2, 1].map(stars => ({
      stars,
      count: starCounts[stars],
      pct: total > 0 ? Math.round((starCounts[stars] / total) * 100) : 0
    }))

    const average = total > 0
      ? Math.round((data.reduce((sum, r) => sum + r.stars, 0) / total) * 10) / 10
      : 0

    return res.status(200).json({
      data,
      summary: { average, total, breakdown }
    })
  } catch (error) {
    console.error('Review submission failed:', error)
    return res.status(500).json({ message: 'Failed to submit review' })
  }
}