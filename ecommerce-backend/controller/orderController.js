const Cart = require('../model/cart')
const CartItem = require('../model/cartItem')
const Order = require('../model/order')
const User = require('../model/user')
const DeliveryOptions = require('../data/deliveryOptions.json')
const Notification=require('../model/notification')
const Product=require('../model/product')
const { getIO } = require('../sockets/ioInstance')
exports.placeOrder = async (req, res) => {
  try {
    if (!req?.session?.user?._id || !req?.session?.user?.cart) {
      return res.status(401).json({ message: 'User is not authenticated or has no cart' })
    }

    const userId = req.session.user._id
    const cart = await Cart.findById(req.session.user.cart)

    if (!cart) {
      return res.status(404).json({ message: 'Cart not found' })
    }

    const cartItem = cart.cartItem ? await CartItem.findById(cart.cartItem).populate('products.product') : null
    if (!cartItem || !cartItem.products.length) {
      return res.status(400).json({ message: 'Your cart is empty' })
    }

    const user = await User.findById(userId)
    const address = user?.address || {}

    let productCost = 0
    let shippingCost = 0
    let seller=[]

    const items =await Promise.all(cartItem.products.map(async(entry) => {
      seller.push(entry.product?.seller)
      const product = entry.product || {}
      const findProduct=await Product.findById(product)

      if(!findProduct){
        return res.status(422).json({message : 'Product not found'})
      }
      findProduct.quantitySold+=entry.quantity
      await findProduct.save()
      const price = entry.price ?? product.price ?? 0
      productCost += price * entry.quantity

      const option = DeliveryOptions.find((o) => o.id === entry.deliveryOption)
      if (option) shippingCost += option.priceCents

      const now=new Date()

      const deliveryDays=option?.deliveryDays ?? 7
      const estimatedDeliveryDate=new Date(now.getTime()+deliveryDays * 24 * 60 * 60 * 1000)

      return {
        product: product._id || entry.product,
        name: product.name || 'Unknown product',
        image: product.image || '',
        quantity: entry.quantity,
        price,
        deliveryOption: entry.deliveryOption || '1',
        estimatedDeliveryDate
      }
    })
  )

    const totalCostBeforeTax = productCost + shippingCost
    const tax = Number((totalCostBeforeTax * 0.1).toFixed(2))
    const totalCostAfterTax = Number((totalCostBeforeTax + tax).toFixed(2))

    const order = new Order({
      user: userId,
      items,
      totalItems: cart.quantity,
      productCost,
      shippingCost,
      totalCostBeforeTax,
      tax,
      totalCostAfterTax,
      address,
    })

      await order.save()
    for (const id of seller) {
      const not = new Notification({
        recipient: id,
        type: 'order_placed',
        message: `Your Product is placed in an order of user : ${userId}`,
        relatedOrder: order._id,
      })
      await not.save()
        const io = getIO()
      if (io) {
        io.to(`user:${id}`).emit('new_notification', not)
      }
    }
    console.log('notification sent')

    cart.quantity = 0
    cartItem.products = []
    await cartItem.save()
    await cart.save()

    return res.status(201).json({ message: 'Order placed successfully', data: order })
  } catch (error) {
    console.error('Error placing order:', error)
    return res.status(500).json({ message: 'Failed to place order' })
  }
}

exports.getOrders = async (req, res) => {
  try {
    if (!req?.session?.user?._id) {
      return res.status(401).json({ message: 'User is not authenticated' })
    }

    const role=req.params.role

    if(role!=='admin'){
      const orders = await Order.find({ user: req.session.user._id })
        .populate('items.product')
        .sort({ createdAt: -1 })
      return res.status(200).json({ data: orders })
    }

      const orders = await Order.find()
      .populate('items.product')
      .sort({ createdAt: -1 })
      return res.status(200).json({ data: orders })
    

  } catch (error) {
    console.error('Error fetching orders:', error)
    return res.status(500).json({ message: 'Failed to fetch orders' })
  }
}

exports.getSoldProducts = async (req, res) => {
  try {
    if (!req?.session?.user?._id) {
      return res.status(401).json({ message: 'User is not authenticated' })
    }

    const sellerId = req.session.user._id

    const orders = await Order.find()
      .populate('items.product')
      .sort({ createdAt: -1 })

    const soldItems = orders.flatMap((order) =>
      order.items.filter((item) => item.product?.seller?.toString() === sellerId.toString())
    )

    console.log(soldItems)

    return res.status(200).json({ data: soldItems })
  } catch (error) {
    console.error('Error fetching sold products:', error)
    return res.status(500).json({ message: 'Failed to fetch sold products' })
  }
}