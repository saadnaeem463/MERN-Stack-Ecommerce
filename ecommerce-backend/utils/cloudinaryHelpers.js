// Cloudinary URLs look like:
//   https://res.cloudinary.com/<cloud>/image/upload/v1699999999/ecommerce/products/<id>.jpg
// To delete an image we need the "public_id", which is everything after
// "/upload/v<digits>/" and before the file extension (including any folder
// prefix, e.g. "ecommerce/products/<id>").
function getPublicIdFromUrl(url) {
    if (!url || typeof url !== 'string') return null
    if (!url.includes('res.cloudinary.com')) return null // not a Cloudinary URL (e.g. old local /uploads path)

    const match = url.match(/\/upload\/(?:v\d+\/)?(.+)\.[a-zA-Z0-9]+$/)
    return match ? match[1] : null
}

module.exports = { getPublicIdFromUrl }
