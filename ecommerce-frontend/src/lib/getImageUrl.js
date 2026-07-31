import { API_URL } from '@/config/api'

// New product/profile images come back from the backend as full Cloudinary
// URLs, which already work from any frontend domain — this passes them
// through unchanged. It only rewrites old-style relative backend paths
// (e.g. '/uploads/xyz.jpg', from before this project moved to Cloudinary),
// which otherwise resolve against the *frontend's* domain and 404.
// Local frontend assets (e.g. 'images/products/placeholder.png') are left
// alone since they don't start with '/uploads'.
export function getImageUrl(path) {
  if (!path) return path
  if (/^https?:\/\//i.test(path)) return path
  if (path.startsWith('/uploads')) return `${API_URL}${path}`
  return path
}
