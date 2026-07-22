const express = require('express')
const adminController = require('../controller/adminController')
const adminRouter = express.Router()

adminRouter.get('/users',adminController.getUsers)
adminRouter.delete('/delete',adminController.deleteUser)
adminRouter.delete('/delete/product/:id',adminController.deleteProduct)

module.exports = adminRouter