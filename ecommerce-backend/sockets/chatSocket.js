const Message = require('../model/message')
const Conversation = require('../model/conversation')

function initChatSocket(io) {
  io.on('connection', (socket) => {
    // Thanks to the session-sharing wrap in app.js, this is the SAME
    // req.session.user your Express routes already use.
    const user = socket.request.session?.user

    if (!user) {
      socket.disconnect()
      return
    }

    console.log(`Socket connected: ${user.firstName} (${socket.id})`)
    // Join a per-user room so we can notify this user's other devices/tabs
    // about events (like new messages) without requiring them to join
    // every conversation room. The Header component listens for
    // `receive_message` on the global socket and uses this to show unread
    // indicators.
    socket.join(`user:${user._id}`)

    socket.on('join_conversation', async (conversationId) => {
      const conversation = await Conversation.findById(conversationId)
      if (!conversation) return

      const isParticipant = [conversation.buyer.toString(), conversation.seller.toString()]
        .includes(user._id.toString())
      if (!isParticipant) return

      socket.join(`conversation:${conversationId}`)
    })

    socket.on('send_message', async ({ conversationId, text }) => {
      if (!text || !text.trim()) return

      const conversation = await Conversation.findById(conversationId)
      if (!conversation) return

      const isParticipant = [conversation.buyer.toString(), conversation.seller.toString()]
        .includes(user._id.toString())
      if (!isParticipant) return

      const message = await Message.create({
        conversation: conversationId,
        sender: user._id,
        text: text.trim()
      })

      const payload = {
        _id: message._id,
        conversation: conversationId,
        text: message.text,
        createdAt: message.createdAt,
        sender: { _id: user._id, firstName: user.firstName, lastName: user.lastName }
      }

      // Notify participants by emitting to their per-user rooms. This
      // ensures global listeners (like the Header) receive the event
      // even when they haven't joined the conversation room.
      const buyerId = conversation.buyer.toString()
      const sellerId = conversation.seller.toString()

      io.to(`user:${buyerId}`).emit('receive_message', payload)
      io.to(`user:${sellerId}`).emit('receive_message', payload)
    })

    socket.on('disconnect', () => {
      console.log(`Socket disconnected: ${user.firstName} (${socket.id})`)
    })
  })
}

module.exports = initChatSocket