const express = require('express')
const wishListController = require('../controller/wishListController')
const wishListRouter = express.Router()

wishListRouter.put('/:id',wishListController.addWishList)
wishListRouter.delete('/:id', wishListController.removeWishList)
wishListRouter.get('/',wishListController.getWishList)

module.exports = wishListRouter
