const  mongoose=require('mongoose')

const CartSchema=new mongoose.Schema({
    
    product : [{
        type : mongoose.Schema.Types.ObjectId,
        ref : 'Product',
        default : []
    }],

    quantity : {
        type : Number,
        default : 0
    }
})

module.exports=mongoose.model('Cart',CartSchema)