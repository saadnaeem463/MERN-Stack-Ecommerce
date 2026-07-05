const  mongoose=require('mongoose')

const CartSchema=new mongoose.Schema({
    
    cartItem : {
        type : mongoose.Schema.Types.ObjectId,
        ref : 'CartItem'
    },

    quantity : {
        type : Number,
        default : 0
    }
})

module.exports=mongoose.model('Cart',CartSchema)