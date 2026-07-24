const express = require('express')
const adminController = require('../controller/adminController')
const adminRouter = express.Router()

adminRouter.get('/users',adminController.getUsers)
adminRouter.delete('/delete',adminController.deleteUser)
adminRouter.delete('/delete/product/:id',adminController.deleteProduct)
adminRouter.get('/reports',adminController.getReports)
adminRouter.patch('/reports/:id/resolve',adminController.resolveReport)

module.exports = adminRouter