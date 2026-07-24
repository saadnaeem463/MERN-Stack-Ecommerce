const mongoose=require('mongoose')

const NotificationSchema=new mongoose.Schema({

    recipient : {
        type : mongoose.Schema.Types.ObjectId,
        ref  : 'User',
        required : true
    },

    type : {
        type : String,
        enum : ['order_delivered','order_placed','product_review','product_removed','product_report'],
        required : true
    },

    message : {
        type : String,
        required : true
    },

    relatedOrder : {
        type : mongoose.Schema.Types.ObjectId,
        ref  : 'Orders',
        required : false
    },

      read: {
    type: Boolean,
    default: false,
  },
}
, {timestamp : true}
)


module.exports = mongoose.model('Notification', NotificationSchema)