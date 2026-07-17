const express = require('express')
const notificationController = require('../controller/notificationController')
const { requireLogin } = require('../middleware/authMiddleware')
const notificationRouter = express.Router()

notificationRouter.get('/', requireLogin, notificationController.getNotifications)
notificationRouter.post('/:notificationId/read', requireLogin, notificationController.markOneRead)
notificationRouter.post('/read-all', requireLogin, notificationController.markAllNotificationsRead)

module.exports = notificationRouter