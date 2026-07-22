const express = require('express')
const orderController = require('../controller/orderController')
const orderRouter = express.Router()

orderRouter.post('/', orderController.placeOrder)
orderRouter.get('/:role', orderController.getOrders)
orderRouter.get('/sold/products', orderController.getSoldProducts)
module.exports = orderRouter
