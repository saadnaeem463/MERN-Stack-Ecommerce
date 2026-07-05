const mongoose=require('mongoose')

const CartItemSchema=new mongoose.Schema({

    product  : [{
        type : mongoose.Schema.Types.ObjectId,
        ref : 'Product',
        default : []
    }],

    quantityOrdered : {
        type : Number,
        default : 0
    }
})

module.exports=mongoose.model('CartItem',CartItemSchema)