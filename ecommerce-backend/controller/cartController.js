const Cart=require('../model/cart')
const CartItem=require('../model/cartItem')
const Product=require('../model/product')

exports.getCart=async (req,res)=>{
    // Make sure the user session exists and contains a cart reference before reading it
    if (!req.session?.user?.cart) {
        return res.status(401).json({ message: 'User is not authenticated or has no cart' })
    }

    const cartId = req.session.user.cart
    // Populate cartItem and then populate products inside cartItem
    const cart = await Cart.findById(cartId).populate({
        path: 'cartItem',
        populate: { path: 'products.product' }
        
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
    const userId=req.session.user?._id

    if (!cart) {
        return res.status(404).json({ message: 'Cart not found' })
    }

    let cartItem = null

    if (cart.cartItem) {
        cartItem = await CartItem.findById(cart.cartItem)
    }

    if (!cartItem) {
        cartItem = new CartItem({
            product: []
        })
        await cartItem.save()
        cart.cartItem = cartItem._id
    }

    const found = cartItem.products.find(p => p.product.toString() === productId.toString())
    const product=await Product.findById(productId)
    console.log(product.seller)
    console.log(userId)
    if(product.seller.toString()===userId.toString()){
        return res.status(422).json({message : 'cannot buy your own products'})
    }
    console.log(product)
    const price=product.price
    
    const validate=product.stock-quantity
    console.log('validate quantity : ',validate)
    
    if(validate<0){
        return res.status(422).json({message : 'Product not in stock'})
    }
    product.stock-=quantity
    console.log('product stock is  : ',product.stock)
    
    if (found) {
        found.quantity += quantity
    } else {

        cartItem.products.push({product : productId,quantity,price })
    }

    cart.quantity += quantity
    await product.save()
    await cartItem.save()
    await cart.save()


    return res.status(200).json({ message: 'Product Added to cart', data: cart })
}


exports.removeFromCart=async(req,res)=>{
    if (!req.session?.user?.cart) {
        return res.status(401).json({ message: 'User is not authenticated or has no cart' })
    }

    const productId= req.params.id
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
            product: []
        })
        await cartItem.save()
        cart.cartItem = cartItem._id
    }
   const foundProduct = cartItem.products.find(p => p.product.toString() === productId.toString())
    
    if (!foundProduct) {
        return res.status(404).json({ message: 'Product not found in cart' })
    }
    const updateProduct=await Product.findById(foundProduct.product)
    updateProduct.stock+=foundProduct.quantity

     const found = cartItem.products.filter(p => p.product.toString() !== productId.toString())
    cart.quantity-=foundProduct.quantity
    cartItem.products=found
    await updateProduct.save()
    await cartItem.save()
    await cart.save()
     return res.status(200).json({data : found})
}

exports.updateQuantity = async (req, res) => {
    if (!req.session?.user?.cart) {
        return res.status(401).json({ message: 'User is not authenticated or has no cart' })
    }

    const { productId } = req.body
    const quantity = Number(req.body.quantity)
    const cartId = req.session.user.cart
    const cart = await Cart.findById(cartId)

    if (!cart) {
        return res.status(404).json({ message: 'Cart not found' })
    }

    const cartItem = cart.cartItem ? await CartItem.findById(cart.cartItem) : null

    if (!cartItem) {
        return res.status(404).json({ message: 'Cart item not found' })
    }
console.log('looking for:', productId)
    const foundProduct = cartItem.products.find(p => p.product.toString() === productId.toString())

    if (!foundProduct) {
        return res.status(404).json({ message: 'Product not found in cart' })
    }

    const updateProduct=await Product.findById(foundProduct.product)
    if(quantity>updateProduct.stock){
        return res.status(422).json({message : 'Quantity exceeds the products in stocks'})
    }
    
    updateProduct.stock+=foundProduct.quantity-quantity
    cart.quantity -= foundProduct.quantity
    foundProduct.quantity = quantity
    cart.quantity += foundProduct.quantity
    await updateProduct.save()
    await cartItem.save()
    await cart.save()

    return res.status(200).json({ data: foundProduct })
}