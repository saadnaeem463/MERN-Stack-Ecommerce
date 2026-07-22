const Product=require('../model/product')
const DeliveryOptions=require('../model/deliveryOptions')
const { check, validationResult } = require('express-validator')
const User = require("../model/user");
const fs=require('fs/promises')

const deleteFiles = async (filePaths = []) => {
  await Promise.all(
    filePaths.map(async (filePath) => {
      try {
        // filePath is stored as '/uploads/filename.jpg', strip the leading slash
        // to join it correctly with your project root
        const absolutePath = path.join(__dirname, '..', filePath.replace(/^\//, ''))
        await fs.unlink(absolutePath)
      } catch (err) {
        console.warn(`Could not delete file ${filePath}:`, err.message)
      }
    })
  )
}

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

exports.getProductByCategory=async (req,res)=>{
    try{
        const cat=req.params.cat
        console.log(cat)
        const products = await Product.find({
        category: { $regex: new RegExp(`^${escapeRegex(cat)}$`, 'i') }
        })
        return res.status(200).json({ data: products })
    }catch(error){
        console.log('Error While fetching products:', error)
        return res.status(500).json({ errors: [{ msg: 'Failed to fetch products' }] })
    }
}

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

exports.updateProduct = async (req, res) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(422).json({ errors: errors.array() })
    }

    const productId = req.params.id
    const seller = req?.session?.user?._id

    const { name, description, price, category, stock } = req.body

    const updateFields = {
      name,
      description,
      price,
      category,
      stock: Number(stock),
    }

    let oldImages = null

    if (req.files && req.files.length > 0) {
      // grab the existing product's images BEFORE overwriting them
      const existingProduct = await Product.findById(productId).select('image images')
      oldImages = existingProduct?.images || []

      const imagePaths = req.files.map((file) => `/uploads/${file.filename}`)
      updateFields.image = imagePaths[0]
      updateFields.images = imagePaths
    }

    const product = await Product.findOneAndUpdate(
      { _id: productId, seller }, // scope to the seller so users can't edit others' products
      { $set: updateFields },
      { new: true, runValidators: true }
    )

    if (!product) {
      return res.status(404).json({ message: 'Product not found' })
    }

    // clean up old images now that the DB update succeeded
    if (oldImages && oldImages.length > 0) {
      await deleteFiles(oldImages)
    }

    return res.status(200).json({ message: 'Product updated successfully', product })
  } catch (error) {
    console.error('Error updating product:', error)
    return res.status(500).json({ message: 'Failed to update product' })
  }
}

// exports.getSoldProducts