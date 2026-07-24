const User = require("../model/user")
const Product=require("../model/product")
const Notification=require('../model/notification')
const Report=require('../model/report')
const { getIO } = require('../sockets/ioInstance')

exports.getUsers=async(req,res)=>{
    const users=await User.find({role : 'user'})
    console.log(users)
    if(!users){
        return res.status(404).json({message : 'No Users Exists'})
    }

    return res.status(202).json({data : users})
}

exports.deleteUser = async (req, res) => {
  try {
    const { userId } = req.body

    const deletedUser = await Product.findByIdAndDelete(userId)

    if (!deletedUser) {
      return res.status(404).json({ message: 'User not found' })
    }

    return res.status(200).json({ message: 'User deleted', data: deletedUser })
  } catch (error) {
    console.error('Failed to delete user:', error)
    return res.status(500).json({ message: 'Failed to delete user' })
  }
}

exports.deleteProduct = async (req, res) => {
  try {
    const { productId } = req.body

    const product=await Product.findById(productId)
    const deletedProduct = await Product.findByIdAndDelete(productId)
    console.log(productId)
    if (!deletedProduct) {
      return res.status(404).json({ message: 'Product Not Found' })
    }

    console.log("product seller id is : ",product.seller)
    const not = new Notification({
            recipient: product.seller,
            type: 'product_removed',
            message: `Your Product has been removed by admin: ${productId}`
          })
          await not.save()
      const io = getIO()
          if (io) {
            io.to(`user:${product.seller}`).emit('new_notification', not)
          }

    return res.status(200).json({ message: 'product deleted', data: deletedProduct })
  } catch (error) {
    console.error('Failed to delete user:', error)
    return res.status(500).json({ message: 'Failed to delete product' })
  }
}

exports.getReports=async(req,res)=>{
   try {
      const reports=await Report.find()
      if(!reports){
        return res.status(402).json({message : 'Failed to get reports!!!!'})
      }

      return res.status(200).json({data : reports})
   } catch (error) {
      return res.status(402).json({message : 'Error While Getting reports!!!!'})
   }
}

exports.resolveReport=async (req,res)=>{
  try {
      const reportId=req.params.id
      const report=await Report.findById(reportId)
      if(!report){
        return res.status(402).json({message : 'report not found'})
      }

      report.isHandled=true
      await report.save()

      return res.status(200).json({message : 'Report Resolved'})
  } catch (error) {
      return res.status(422).json({message : 'Error while resolving Report'})
  }
}