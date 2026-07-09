const express = require('express')
const reviewController = require('../controller/reviewController')
const { requireLogin } = require('../middleware/authMiddleware')
const reviewRouter = express.Router()

reviewRouter.put('/:id', requireLogin, reviewController.putReview)
reviewRouter.get('/:id', reviewController.getReview)

module.exports=reviewRouter