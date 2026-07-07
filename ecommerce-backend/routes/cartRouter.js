const express=require('express')
const cartController=require('../controller/cartController')
const cartRouter=express.Router()

cartRouter.get('/', cartController.getCart)
cartRouter.put('/', cartController.addItem)
cartRouter.put('/update', cartController.updateQuantity)
cartRouter.put('/:id', cartController.removeFromCart)

module.exports=cartRouter