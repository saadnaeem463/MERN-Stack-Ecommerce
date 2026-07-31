const express = require('express')
const userController = require('../controller/userController')
const { requireLogin } = require('../middleware/authMiddleware')
const userProfileRouter = express.Router()
const multer = require('multer')
const createCloudinaryStorage = require('../config/cloudinaryStorage')

// Profile pictures go to Cloudinary too, for the same reason as product
// photos: local disk uploads get wiped on redeploy on most PaaS hosts.
const upload = multer({
  storage: createCloudinaryStorage('ecommerce/profiles'),
  fileFilter: (req, file, cb) => {
    if (['image/png', 'image/jpeg', 'image/jpg'].includes(file.mimetype)) {
      cb(null, true)
    } else {
      cb(new Error('Only image files are allowed'))
    }
  },
  limits: { files: 1 },
})

userProfileRouter.get('/',userController.fetchProfile)
userProfileRouter.put('/', upload.single('image'), userController.updateProfile)

module.exports=userProfileRouter