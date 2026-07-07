const express=require('express')
const deliveryOptionController=require('../controller/deliveryOptionController')
const deliveryRouter=express.Router()

deliveryRouter.get('/:id',deliveryOptionController.getDeliveryOptions)
deliveryRouter.post('/:id',deliveryOptionController.updateOptions)

module.exports=deliveryRouter