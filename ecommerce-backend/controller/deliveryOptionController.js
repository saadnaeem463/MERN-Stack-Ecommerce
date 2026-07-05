
const deliveryOptions=require('../model/deliveryOptions')
const Product=require('../model/product')
exports.getDeliveryOptions=async(req,res)=>{
    const productId=req.body.params
    const product=await Product.findById(productId)

    if(!product.deliveryOption){
        return res.status(422).json({message : "Failed to get delivery Options"})
    }

    return res.status(200).json({data : product.deliveryOption})
}