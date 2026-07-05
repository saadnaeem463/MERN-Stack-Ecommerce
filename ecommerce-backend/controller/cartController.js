const Cart=require('../model/cart')

exports.getCart=async (req,res)=>{
    // Make sure the user session exists and contains a cart reference before reading it
    if (!req.session?.user?.cart) {
        return res.status(401).json({ message: 'User is not authenticated or has no cart' })
    }

    const cartId = req.session.user.cart
    const cart = await Cart.findById(cartId) // Load the cart from MongoDB using the ID stored in session

    if (!cart) {
        return res.status(404).json({ message: 'Cart not found' })
    }

    return res.status(200).json({ data: cart })
}

exports.addItem=async(req,res)=>{
    if (!req.session?.user?.cart) {
        return res.status(401).json({ message: 'User is not authenticated or has no cart' })
    }

    const { productId } = req.body
    const quantity = Number(req.body.quantity) || 1
    const cartId = req.session.user.cart
    const cart = await Cart.findById(cartId)

    if (!cart) {
        return res.status(404).json({ message: 'Cart not found' })
    }

    const found = cart.product.some((itemId) => itemId.toString() === productId.toString())

    if (found) {
    cart.quantity += quantity
    } else {
    cart.product.push(productId)
    cart.quantity += quantity
    }
    await cart.save()

    return res.status(200).json({ message: 'Product Added to cart', data: cart })
}
