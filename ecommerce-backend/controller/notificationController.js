const Notification = require("../model/notification")


exports.getNotifications=async(req,res)=>{
    try {
        const userId=req?.session?.user?._id

        const notifications=await Notification.find({recipient : userId}).
        sort({createdAt : -1})
        .limit(50)

        const unreadCount=notifications.filter(n=>!n.read).length
        return res.status(200).json({ notifications, unreadCount })
  } catch (error) {
    console.error('Failed to load notifications:', error)
    return res.status(500).json({ message: 'Failed to load notifications' })
  }
}

exports.markOneRead=async(req,res)=>{
    try{
        const userId=req?.session?.user?._id
        const {notificationId}=req.params

        const notifications=await Notification.findOne({_id : notificationId,recipient : userId})
        if(!notifications){
            return res.status(404).json({ message: 'Notification not found' })
        }

        notifications.read=true
        await notifications.save()

        return res.status(200).json({ success: true })
    } catch (error) {
        console.error('Failed to mark notification as read:', error)
        return res.status(500).json({ message: 'Failed to mark notification read' })
  }
}

exports.markAllNotificationsRead = async (req, res) => {
  try {
    const userId = req.session.user._id
    await Notification.updateMany({ recipient: userId, read: false }, { read: true })
    return res.status(200).json({ success: true })
  } catch (error) {
    console.error('Failed to mark all notifications as read:', error)
    return res.status(500).json({ message: 'Failed to mark all notifications read' })
  }
}