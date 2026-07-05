const express=require('express')
const cartController=require('../controller/cartController')
const cartRouter=express.Router()

cartRouter.get('/', cartController.getCart)
cartRouter.put('/', cartController.addItem)

module.exports=cartRouter