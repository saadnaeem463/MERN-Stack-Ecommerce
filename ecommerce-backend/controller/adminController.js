const User = require("../model/user")
const Product=require("../model/product")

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

    const deletedProduct = await Product.findByIdAndDelete(productId)
    console.log(productId)
    if (!deletedProduct) {
      return res.status(404).json({ message: 'Product Not Found' })
    }

    return res.status(200).json({ message: 'product deleted', data: deletedProduct })
  } catch (error) {
    console.error('Failed to delete user:', error)
    return res.status(500).json({ message: 'Failed to delete product' })
  }
}