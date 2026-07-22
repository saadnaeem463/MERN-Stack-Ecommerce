const express = require('express')
const userController = require('../controller/userController')
const { requireLogin } = require('../middleware/authMiddleware')
const userProfileRouter = express.Router()
const multer=require('multer')
const upload = multer({
  storage: multer.diskStorage({
    destination: 'uploads/profiles',
    filename: (req, file, cb) => {
      const crypto = require('crypto')
      cb(null, crypto.randomUUID() + '_' + file.originalname)
    },
  }),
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