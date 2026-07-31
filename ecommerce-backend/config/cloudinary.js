const cloudinary = require('cloudinary').v2

// Cloudinary supports two ways to configure credentials:
//   1. A single CLOUDINARY_URL=cloudinary://<api_key>:<api_secret>@<cloud_name>
//      -> the SDK reads this automatically, no code needed for it.
//   2. Three separate vars: CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET
// If CLOUDINARY_URL is present we leave the SDK's auto-config alone --
// calling .config() here with the separate (unset) vars would otherwise
// overwrite it with undefined values.
if (!process.env.CLOUDINARY_URL) {
    cloudinary.config({
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
        api_key: process.env.CLOUDINARY_API_KEY,
        api_secret: process.env.CLOUDINARY_API_SECRET,
    })
}

module.exports = cloudinary

