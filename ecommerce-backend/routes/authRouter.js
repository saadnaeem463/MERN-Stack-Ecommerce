const express = require('express')
const authController = require('../controller/authController')
const authRouter = express.Router()

authRouter.post('/signup', authController.signupValidation, authController.postSignup)
authRouter.post('/login',authController.postLogin)
authRouter.post('/logout',authController.logOut)

module.exports = authRouter
