const User = require("../model/user")
const Product=require('../model/product')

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

    const alreadyInWishlist = user.wishList.some(
        (prodId) => prodId.toString() === productId.toString()
    );

    if (alreadyInWishlist) {
        return res.status(422).json({ message: 'Product already in wishlist' });
    }

    user.wishList.push(productId)
    await user.save()

    return res.status(200).json({message : 'Product sucessfully added to wish list'})
}

exports.removeWishList = async (req, res) => {
    if (!req?.session?.user?._id) {
        return res.status(401).json({ message: 'Couldnt find user id' })
    }

    const productId = req.params.id
    const userId = req?.session?.user?._id
    const user = await User.findById(userId)

    if (!user) {
        return res.status(401).json({ message: 'Couldnt find user' })
    }

    const updatedList=user.wishList.filter((product)=>{
        console.log('product is',product)
       return product.toString()!==productId.toString()
    })
    user.wishList=updatedList
    await user.save()
    return res.status(200).json({ data : updatedList })
}

exports.getWishList=async(req,res)=>{

    
    if(!req?.session?.user?._id){
        return res.status(401).json({message : 'Couldnt find user id'})
    }

    const userId=req?.session?.user?._id
    const user=await User.findById(userId).populate('wishList')
    if(!user){
        return res.status(401).json({message : 'Couldnt find user'})
    }

    return res.status(200).json({data: user.wishList})
}