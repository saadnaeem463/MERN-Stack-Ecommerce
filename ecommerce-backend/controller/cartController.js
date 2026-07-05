const Cart=require('../model/cart')
const CartItem=require('../model/cartItem')

exports.getCart=async (req,res)=>{
    // Make sure the user session exists and contains a cart reference before reading it
    if (!req.session?.user?.cart) {
        return res.status(401).json({ message: 'User is not authenticated or has no cart' })
    }

    const cartId = req.session.user.cart
    // Populate cartItem and then populate products inside cartItem
    const cart = await Cart.findById(cartId).populate({
        path: 'cartItem',
        populate: {
            path: 'product'
        }
    })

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

    let cartItem = null

    if (cart.cartItem) {
        cartItem = await CartItem.findById(cart.cartItem)
    }

    if (!cartItem) {
        cartItem = new CartItem({
            product: [],
            quantityOrdered: 0
        })
        await cartItem.save()
        cart.cartItem = cartItem._id
    }

    const found = cartItem.product.some((itemId) => itemId?.toString() === productId?.toString())

    if (found) {
        cartItem.quantityOrdered += quantity
    } else {
        cartItem.product.push(productId)
        cartItem.quantityOrdered += quantity
    }

    cart.quantity += quantity
    await cartItem.save()
    await cart.save()

    return res.status(200).json({ message: 'Product Added to cart', data: cart })
}
