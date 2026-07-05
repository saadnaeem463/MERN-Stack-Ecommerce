const mongoose=require('mongoose')

const DeliveryOptionSchema=mongoose.Schema({
    
    deliveryDays : {type : Number,default : 0},
    price  : {type : Number,default : 0}
    
}, { 
    timestamps: true 
})

module.exports=mongoose.model('DeliveryOptions',DeliveryOptionSchema)