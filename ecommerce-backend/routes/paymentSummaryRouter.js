const express=require('express')
const paymentSummaryController=require('../controller/paymentSummaryController')
const paymentSummaryRouter=express.Router()

paymentSummaryRouter.get('/',paymentSummaryController.getPaymentSummary)

module.exports=paymentSummaryRouter