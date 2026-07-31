
const User = require("../model/user");
const Product = require('../model/product')
const fs=require('fs/promises')
const path=require('path')
const Report=require('../model/report')
const Notification=require('../model/notification')
const { getIO } = require('../sockets/ioInstance')
const cloudinary = require('../config/cloudinary')
const { getPublicIdFromUrl } = require('../utils/cloudinaryHelpers')
exports.fetchProfile = async (req, res) => {
  try {
    const userId = req?.session?.user?._id;
    if (!userId) {
      return res.status(401).json({ message: "user not found" });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(402).json({ message: "failed to find user" });
    }

    return res.status(202).json({ data: user });
  } catch (error) {
    return res.status(402).json({ message: "error while finding user" });
  }
};


exports.updateProfile = async (req, res) => {
  try {
    if (!req.session.user) {
      return res.status(401).json({ message: 'user not found' })
    }

    const userId = req.session.user._id
    const { firstName, lastName, houseNo, street, city } = req.body

    const updateFields = {
      firstName,
      lastName,
      'address.houseNo': houseNo,
      'address.street': street,
      'address.city': city,
    }

    let oldImage = null

    if (req.file) {
      const existingImage = await User.findById(userId).select('image')
      oldImage = existingImage?.image || null
      // multer-storage-cloudinary puts the full Cloudinary secure URL in file.path
      updateFields.image = req.file.path
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { $set: updateFields },
      { new: true, runValidators: true }
    ).select('-password')

    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }

    if (oldImage) {
      const publicId = getPublicIdFromUrl(oldImage)

      if (publicId) {
        try {
          await cloudinary.uploader.destroy(publicId)
        } catch (destroyErr) {
          console.warn('Could not delete old Cloudinary profile image:', destroyErr.message)
        }
      } else {
        // Fallback for any older images still stored as local '/uploads/...'
        // paths from before this project moved to Cloudinary.
        const oldImagePath = path.join(__dirname, '..', oldImage.replace(/^\//, ''))
        try {
          await fs.unlink(oldImagePath)
        } catch (unlinkErr) {
          console.warn('Could not delete old profile image:', unlinkErr.message)
        }
      }
    }

    return res.status(200).json({ message: 'Profile updated successfully', data: user })
  } catch (error) {
    console.error('Error updating profile:', error)
    return res.status(500).json({ message: 'Failed to update profile' })
  }
}
