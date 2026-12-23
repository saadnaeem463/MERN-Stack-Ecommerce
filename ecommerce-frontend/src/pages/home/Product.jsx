import { useState } from 'react'
import { useNavigate } from 'react-router'
import { motion } from 'framer-motion'
import { Check, Heart, Minus, Plus, ShoppingBag, Star, Trash2 } from 'lucide-react'
import { Link } from 'react-router'
import { useShop } from '@/context/ShopContext'
import { deleteProduct } from '@/services/service'
import { getResponsiveImageUrl } from '@/lib/getImageUrl'
import { ConfirmDialog } from '@/components/ConfirmDialog'

const Product = ({ product, onDeleted }) => {
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [isDeleted, setIsDeleted] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const navigate = useNavigate()
  const { addToCart, wishlistIds, toggleWishlist, isLoggedIn, isAdmin } = useShop()
  const productId = product._id || product.id
  const isWishlisted = wishlistIds.includes(productId)
  const productImage = product.image || product.images?.[0]
  const imageSrc = getResponsiveImageUrl(productImage, 640) || '/images/products/placeholder.svg'
  const imageSrcSet = productImage
    ? [320, 480, 640, 960].map((width) => `${getResponsiveImageUrl(productImage, width)} ${width}w`).join(', ')
    : undefined

  async function handleAdd(event) {
    event.stopPropagation()
    if (!isLoggedIn) {
      navigate('/login')
      return
    }
    try {
      await addToCart(productId, quantity)
      setAdded(true)
      setTimeout(() => setAdded(false), 1300)
    } catch (error) {
      console.error('Failed to add item to cart:', error)
      if (error?.message?.includes('Authentication required')) {
        navigate('/login')
        return
      }
      setErrorMessage(error?.message || 'Failed to add item to cart')
      setTimeout(() => setErrorMessage(''), 3000)
    }
  }

  function handleWishlist(event) {
    event.stopPropagation()
    if (!isLoggedIn) {
      navigate('/login')
      return
    }
    toggleWishlist(productId)
  }

  async function handleDelete(event) {
    event.stopPropagation()
    setShowDeleteConfirm(true)
  }

  async function confirmDelete() {
    try {
      await deleteProduct(productId)
      setIsDeleted(true)
      onDeleted?.(productId)
    } catch (error) {
      console.error('Failed to delete product:', error)
      setErrorMessage(error?.message || 'Failed to delete product')
      setTimeout(() => setErrorMessage(''), 3000)
    } finally {
      setShowDeleteConfirm(false)
    }
  }

  if (isDeleted) return null

  const stars = Number(product.rating?.stars || 0)

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.28 }}
      className="market-product group"
    >
      <div className="market-product__image-wrap">
        <Link
          to={`/product/${productId}`}
          aria-label={`View ${product.name}`}
          className="market-product__image-link absolute inset-0"
        >
          <img
            src={imageSrc}
            srcSet={imageSrcSet}
            sizes="(min-width: 1280px) 22vw, (min-width: 1024px) 28vw, (min-width: 640px) 44vw, 100vw"
            alt={product.name}
            className="market-product__image"
            loading="lazy"
          />
        </Link>
        {errorMessage && (
          <p className="absolute inset-x-2 top-12 z-10 rounded-md bg-rose-700 px-3 py-2 text-xs font-bold text-white" role="alert">
            {errorMessage}
          </p>
        )}
        <span className="market-product__tag">{product.category}</span>
        {!isAdmin && (
          <button
            type="button"
            onClick={handleWishlist}
            aria-label={isWishlisted ? `Remove ${product.name} from saved pieces` : `Save ${product.name}`}
            aria-pressed={isWishlisted}
            className="market-product__wishlist"
          >
            <Heart aria-hidden="true" className={isWishlisted ? 'h-4 w-4 fill-rose-600 text-rose-600' : 'h-4 w-4'} />
          </button>
        )}
        <span className={
          'market-product__stock ' +
          (product.stock <= 0 ? 'market-product__stock--out' : product.stock <= 5 ? 'market-product__stock--low' : '')
        }>
          {product.stock <= 0 ? 'Out of stock' : product.stock <= 5 ? `Only ${product.stock} left` : 'Ready to ship'}
        </span>
      </div>

      <div className="market-product__info">
        <div className="market-product__meta">
          <Link to={`/product/${productId}`} className="market-product__name hover:underline">
            {product.name}
          </Link>
          <p className="market-product__price">${Number(product.price).toFixed(2)}</p>
        </div>
        <div className="market-product__meta">
          <span className="market-product__rating">
            <Star aria-hidden="true" className={`h-3.5 w-3.5 ${stars > 0 ? 'fill-amber-500 text-amber-500' : ''}`} />
            {stars > 0 ? stars.toFixed(1) : 'Not rated'}
          </span>
        </div>

        {!isAdmin && (
          <div className="market-product__actions">
            <div className="market-product__quantity" aria-label={`${quantity} items selected`}>
              <button
                type="button"
                aria-label={`Decrease ${product.name} quantity`}
                onClick={() => setQuantity((value) => Math.max(1, value - 1))}
              >
                <Minus aria-hidden="true" className="h-3.5 w-3.5" />
              </button>
              <span aria-live="polite">{quantity}</span>
              <button
                type="button"
                aria-label={`Increase ${product.name} quantity`}
                disabled={product.stock <= 0 || quantity >= product.stock}
                onClick={() => setQuantity((value) => Math.min(product.stock, value + 1))}
              >
                <Plus aria-hidden="true" className="h-3.5 w-3.5" />
              </button>
            </div>
            <button
              type="button"
              onClick={handleAdd}
              disabled={product.stock <= 0}
              className="market-product__add"
            >
              {added ? <Check aria-hidden="true" className="h-3.5 w-3.5" /> : <ShoppingBag aria-hidden="true" className="h-3.5 w-3.5" />}
              {added ? 'In your bag' : 'Add to bag'}
            </button>
          </div>
        )}

        {isAdmin && (
          <button
            type="button"
            onClick={handleDelete}
            className="market-product__remove mt-3"
          >
            <Trash2 aria-hidden="true" className="h-3.5 w-3.5" /> Remove listing
          </button>
        )}
      </div>
      <ConfirmDialog
        open={showDeleteConfirm}
        title={`Delete "${product.name}"?`}
        message="This action can't be undone. The product will be permanently removed from the marketplace."
        onConfirm={confirmDelete}
        onCancel={() => setShowDeleteConfirm(false)}
      />
    </motion.article>
  )
}

export default Product
