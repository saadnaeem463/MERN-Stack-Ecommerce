const  mongoose=require('mongoose')

const ReportSchema=new mongoose.Schema({
    
    productId : {
        type : mongoose.Schema.Types.ObjectId,
        ref : 'Product'
    },

    userId : {
        type : mongoose.Schema.Types.ObjectId,
        ref : 'User'
    },

    details:{
        type : String
    },

    reason : {
        type : String
    },

    isHandled :{type : Boolean, default : false}
})

module.exports=mongoose.model('Report',ReportSchema)