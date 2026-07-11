const express = require('express')
const chatController = require('../controller/chatController')
const { requireLogin } = require('../middleware/authMiddleware')
const chatRouter = express.Router()

chatRouter.post('/start', requireLogin, chatController.startConversation)
chatRouter.get('/', requireLogin, chatController.getMyConversations)
chatRouter.get('/:conversationId/messages', requireLogin, chatController.getMessages)

module.exports = chatRouter