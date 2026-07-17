const Notification = require('../model/notification')
const Order=require('../model/order')

// How often the sweep runs. Every 5 minutes is fine for dev/demo — in a
// real app you'd probably widen this, since delivery dates are usually
// days away anyway.

const SWEEP_INTERVAL_MS=1*60*1000

async function sweepDeliveries(io){
    try {
        const now=new Date()

        const orders=await Order.find({status : {$ne : 'delivered'}})

        for(const order of orders){
            let changed=false

            for(const item of order.items){
                if(item.status==='pending' && item.estimatedDeliveryDate &&item.estimatedDeliveryDate<=now){
                    changed=true
                    item.status='delivered'
                }
            }

            if(!changed) continue

            const allDelivered=order.items.every((item)=>item.status==='delivered')
            if(allDelivered) order.status='delivered'

            const notification=await Notification.create({
                recipient: order.user,
                type: 'order_delivered',
                message: 'Your order has been delivered.',
                relatedOrder: order._id,
            })

              if (io) {
          io.to(`user:${order.user}`).emit('new_notification', notification)
        }

            await order.save()
        }
    } catch (error) {
        console.error('Delivery sweep failed:', error)
    }
}

function startDeliverySweep(io){
    // Run once immediately on startup, then on a timer — otherwise you'd
  // wait a full interval before the first sweep ever happens.
  sweepDeliveries(io)
  setInterval(() => sweepDeliveries(io), SWEEP_INTERVAL_MS)
  console.log(`Delivery sweep job started (every ${SWEEP_INTERVAL_MS / 60000} min)`)
}

module.exports = { startDeliverySweep, sweepDeliveries }