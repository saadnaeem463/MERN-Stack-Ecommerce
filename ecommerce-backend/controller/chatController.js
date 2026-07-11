// Chat controller: handles creating conversations, listing a user's
// conversations, and loading messages for a conversation.
// Routes mounted at `/api/chat`.
const Conversation = require('../model/conversation')
const Message = require('../model/message')
const Product=require('../model/product')
exports.startConversation = async (req, res) => {
  try {
    const buyerId = req.session.user._id
    const { productId } = req.body

    const product = await Product.findById(productId)
    if (!product) {
      return res.status(404).json({ message: 'Product not found' })
    }
    if (!product.seller) {
      return res.status(400).json({ message: 'This product has no seller on record' })
    }
    if (product.seller.toString() === buyerId.toString()) {
      return res.status(400).json({ message: "You can't message yourself about your own product" })
    }

    // Try to find an existing conversation between buyer and seller
    let conversation = await Conversation.findOne({
      buyer: buyerId,
      seller: product.seller,
      product: product._id,
    })

    if (!conversation) {
      // If none exists, create and persist a new conversation record
      conversation = new Conversation({
        buyer: buyerId,
        seller: product.seller,
        product: product._id,
      })
      await conversation.save()
    }

    return res.status(200).json({ conversation })
  } catch (error) {
    console.error('Failed to start conversation:', error)
    return res.status(500).json({ message: 'Failed to start conversation' })
  }
}

exports.getMyConversations = async (req, res) => {
  try {
    const userId = req.session.user._id
    const conversations = await Conversation.find({ $or: [{ buyer: userId }, { seller: userId }] })
      .populate('buyer', 'firstName lastName')
      .populate('seller', 'firstName lastName')
      .populate('product', 'name images')

    return res.status(200).json({ conversations })
  } catch (error) {
    console.error('Failed to load conversations:', error)
    return res.status(500).json({ message: 'Failed to load conversations' })
  }
}

exports.getMessages = async (req, res) => {
  try {
    const userId = req.session.user._id
    const { conversationId } = req.params

    const conversation = await Conversation.findById(conversationId)
    if (!conversation) {
      return res.status(404).json({ message: 'conversation not found' })
    }

    const isParticipant = [conversation.buyer.toString(), conversation.seller.toString()].includes(userId.toString())
    if (!isParticipant) {
      return res.status(403).json({ message: 'Not your conversation' })
    }

    const messages = await Message.find({ conversation: conversationId })
      .populate('sender', 'firstName lastName')
      .sort({ createdAt: 1 })

    return res.status(200).json({ messages })
  } catch (error) {
    console.error('Failed to load messages:', error)
    return res.status(500).json({ message: 'Failed to load messages' })
  }
}