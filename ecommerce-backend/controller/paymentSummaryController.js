const Cart = require('../model/cart')
const DeliveryOptions = require('../data/deliveryOptions.json')

exports.getPaymentSummary = async (req, res) => {
    try {
        if (!req.session?.user?.cart) {
            return res.status(401).json({ message: 'User is not authenticated or has no cart' })
        }

        const findCart = await Cart.findById(req.session.user.cart).populate({
            path: 'cartItem',
            populate: { path: 'products.product' }
        })

        if (!findCart || !findCart.cartItem) {
            return res.status(404).json({ message: 'Cart not found' })
        }

        const totalItems = findCart.quantity
        let productCost = 0
        let shippingCost = 0

        findCart.cartItem.products.forEach((entry) => {
            productCost += entry.product.price * entry.quantity

            const option = DeliveryOptions.find(o => o.id === entry.deliveryOption)
            if (option) shippingCost += option.priceCents
        })

        const totalCostBeforeTax = productCost + shippingCost
        const tax = totalCostBeforeTax * 0.1
        const totalCostAfterTax = totalCostBeforeTax + tax

        return res.status(200).json({
            data: {
                totalItems,
                productCost,
                shippingCost,
                tax,
                totalCostBeforeTax,
                totalCostAfterTax
            }
        })
    } catch (err) {
        console.error(err)
        return res.status(500).json({ message: 'Failed to compute payment summary' })
    }
}