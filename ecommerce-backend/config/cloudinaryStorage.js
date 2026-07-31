const cloudinary = require('./cloudinary')

// A minimal Multer storage engine that streams the incoming file directly
// to Cloudinary instead of writing it to local disk. Multer calls
// `_handleFile` for every uploaded file and expects `cb(null, fileInfo)`
// once it's stored, where fileInfo becomes `req.file` / `req.files[i]`.
//
// We deliberately don't use the `multer-storage-cloudinary` npm package
// here because its latest version only declares support for Cloudinary v1
// as a peer dependency, which conflicts with the current Cloudinary v2
// SDK. This does the same job in ~20 lines with no extra dependency.
class CloudinaryStorage {
  constructor({ folder }) {
    this.folder = folder
  }

  _handleFile(req, file, cb) {
    const uploadStream = cloudinary.uploader.upload_stream(
      { folder: this.folder, resource_type: 'image' },
      (error, result) => {
        if (error) return cb(error)

        cb(null, {
          // Multer conventionally exposes these as file.path / file.filename.
          // path -> the permanent, absolute Cloudinary URL (safe to store in MongoDB
          //         and safe to load from any frontend domain).
          // filename -> Cloudinary's public_id, needed later if we want to delete the image.
          path: result.secure_url,
          filename: result.public_id,
          size: result.bytes,
        })
      },
    )

    file.stream.pipe(uploadStream)
  }

  _removeFile(req, file, cb) {
    cloudinary.uploader.destroy(file.filename, cb)
  }
}

// folder: Cloudinary folder to organize uploads under, e.g. 'ecommerce/products'
module.exports = (folder) => new CloudinaryStorage({ folder })
