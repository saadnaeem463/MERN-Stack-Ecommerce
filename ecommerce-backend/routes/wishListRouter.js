const express = require('express')
const wishListController = require('../controller/wishListController')
const wishListRouter = express.Router()

wishListRouter.put('/:id',wishListController.addWishList)

module.exports = wishListRouter
