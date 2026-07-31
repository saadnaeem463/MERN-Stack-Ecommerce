const express = require('express')
const multer = require('multer')
const createCloudinaryStorage = require('../config/cloudinaryStorage')
const productController = require('../controller/productController')
const router = express.Router()

// Files are streamed straight to Cloudinary instead of local disk, so
// they survive redeploys/restarts on hosts like Render/Railway that wipe
// the filesystem on every restart.
const upload = multer({
  storage: createCloudinaryStorage('ecommerce/products'),
  fileFilter: (req, file, cb) => {
    if (['image/png', 'image/jpeg', 'image/jpg'].includes(file.mimetype)) {
      cb(null, true)
    } else {
      cb(new Error('Only image files are allowed'))
    }
  },
  limits: { files: 3 },
})

const handleUpload = (fieldName) => (req, res, next) => {
  upload.array(fieldName, 3)(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_COUNT') {
        return res.status(400).json({ errors: [{ msg: 'You can upload up to 3 photos only.' }] })
      }
      return res.status(400).json({ errors: [{ msg: err.message }] })
    }

    if (err) {
      return res.status(400).json({ errors: [{ msg: err.message }] })
    }

    next()
  })
}

router.post('/', handleUpload('photos'), productController.validateProduct, productController.postProduct)

router.get('/', productController.getProduct)
router.get('/search', productController.searchProducts)
router.get('/category/:cat', productController.getProductByCategory)
router.get('/:id', productController.getProductById)

router.put('/edit/:id', handleUpload('images'), productController.updateProduct)
router.post('/report/:id',productController.postReport)

module.exports = router