const User = require("../model/user")

exports.addWishList=async(req,res)=>{

    
    if(!req?.session?.user?._id){
        return res.status(401).json({message : 'Couldnt find user id'})
    }

    const productId=req.params.id

    const userId=req?.session?.user?._id
    const user=await User.findById(userId)

    if(!user){
        return res.status(401).json({message : 'Couldnt find user'})
    }

    user.wishList.push(productId)
    await user.save()

    return res.status(200).json({message : 'Product sucessfully added to wish list'})

}