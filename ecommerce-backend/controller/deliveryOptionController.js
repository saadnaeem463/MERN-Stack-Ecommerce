const Cart = require('../model/cart')
const CartItem = require('../model/cartItem')

exports.getDeliveryOptions = async (req, res) => {
  if (!req.session?.user?.cart) {
    return res.status(401).json({ message: 'User is not authenticated or has no cart' })
  }

  const productId = req.params.id
  const cart = await Cart.findById(req.session.user.cart)
  if (!cart?.cartItem) {
    return res.status(404).json({ message: 'Cart not found' })
  }

  const cartItem = await CartItem.findById(cart.cartItem)
  const entry = cartItem.products.find(p => p.product.toString() === productId.toString())

  if (!entry) {
    return res.status(404).json({ message: 'Product not found in cart' })
  }

  return res.status(200).json({ data: entry.deliveryOption })
}

exports.updateOptions = async (req, res) => {
  if (!req.session?.user?.cart) {
    return res.status(401).json({ message: 'User is not authenticated or has no cart' })
  }

  const productId = req.params.id
  const { selectedOption } = req.body

  const cart = await Cart.findById(req.session.user.cart)
  if (!cart?.cartItem) {
    return res.status(404).json({ message: 'Cart not found' })
  }

  const cartItem = await CartItem.findById(cart.cartItem)
  const entry = cartItem.products.find(p => p.product.toString() === productId.toString())

  if (!entry) {
    return res.status(404).json({ message: 'Product not found in cart' })
  }

  entry.deliveryOption = selectedOption
  await cartItem.save()

  return res.status(200).json({ data: entry.deliveryOption })
}