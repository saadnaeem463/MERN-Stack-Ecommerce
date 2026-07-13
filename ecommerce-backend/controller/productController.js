const Product=require('../model/product')
const DeliveryOptions=require('../model/deliveryOptions')
const { check, validationResult } = require('express-validator')

exports.getProduct=async (req,res)=>{
    try{
        const products=await Product.find()
        return res.status(200).json({ data: products })
    }catch(error){
        console.log('Error While fetching products:', error)
        return res.status(500).json({ errors: [{ msg: 'Failed to fetch products' }] })
    }
}

exports.getProductById=async (req,res)=>{
    try{
        const { id } = req.params
        const product = await Product.findById(id)
        console.log(id)
        console.log(product)
        if(!product){
            return res.status(404).json({ errors: [{ msg: 'Product not found' }] })
        }
        return res.status(200).json({ data: product })
    }catch(error){
        console.log('Error While fetching product by id:', error)
        return res.status(500).json({ errors: [{ msg: 'Failed to fetch product' }] })
    }
}

exports.validateProduct=[
    check('name')
    .trim()
    .isLength({ min: 2 })
    .withMessage('Name should be at least 2 characters long')
    .matches(/^[A-Za-z\s]+$/)
    .withMessage('First name should contain only letters and spaces'),

    check('price')
    .isNumeric()
    .withMessage('Only Numeric values allowed for Price'),
    
    check('stock')
    .isInt()
    .withMessage('Only Int values allowed for stocks'),

   check('category')
  .isString()
  .trim()
  .notEmpty()
  .matches(/^[A-Za-z\s]+$/)
  .withMessage('Category must contain only letters and spaces')
]

exports.postProduct=async (req,res)=>{
    const errors=validationResult(req)
    const seller=req?.session?.user?._id

    if(!errors.isEmpty()){
        return res.status(422).json({ errors: errors.array() })
    }

    const { name, description, price, category, stock } = req.body

    if(!req.files || req.files.length === 0){
        return res.status(409).json({ errors: [{ msg: 'Images Not Provided' }] })
    }

    const imagePaths = req.files.map(file => `/uploads/${file.filename}`)

    const deliveryOptionn=new DeliveryOptions()
    await deliveryOptionn.save()
    
    const product = new Product({
        seller,
        name,
        description,
        price,
        image: imagePaths[0],
        images: imagePaths,
        category,
        stock: Number(stock),
        rating: {
            stars: 0,
            stock: Number(stock) || 0
        },
        deliveryOption : deliveryOptionn._id,
        quantityOrdered : 0
    })

    await product.save()

    return res.status(201).json({ message: 'Product uploaded successfully', product })
}