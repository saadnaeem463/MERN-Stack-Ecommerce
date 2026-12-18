import { useState } from 'react'
import { useNavigate } from 'react-router'
import { motion } from 'framer-motion'
import { Check, Heart, Minus, Plus, ShoppingBag, Star, Trash2 } from 'lucide-react'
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
  const imageSrc = getResponsiveImageUrl(productImage, 640) || 'images/products/placeholder.png'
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

  const stars = product.rating?.stars || 0

  return (
    <motion.article layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.28 }} className="group">
      <div
        role="button"
        tabIndex={0}
        onClick={() => navigate(`/product/${productId}`)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') navigate(`/product/${productId}`)
        }}
        aria-label={`View ${product.name}`}
        className="relative aspect-[4/4.7] cursor-pointer overflow-hidden rounded-[1.5rem] bg-[#eee8dd] focus:outline-none focus:ring-2 focus:ring-[#b27035] focus:ring-offset-2"
      >
        {errorMessage && (
          <div className="absolute left-3 right-3 top-3 z-10 rounded-full bg-rose-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg">
            {errorMessage}
          </div>
        )}
        <img
          src={imageSrc}
          srcSet={imageSrcSet}
          sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          alt={product.name}
          className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
          loading="lazy"
        />
        <div className="absolute inset-x-0 top-0 flex items-center justify-between p-3">
          <span className="rounded-full bg-[#fffdfa]/90 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#663f22] backdrop-blur">
            {product.category}
          </span>
          {!isAdmin && (
            <button
              type="button"
              onClick={handleWishlist}
              aria-label={isWishlisted ? `Remove ${product.name} from saved pieces` : `Save ${product.name}`}
              aria-pressed={isWishlisted}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#fffdfa]/90 text-[#16352c] backdrop-blur transition hover:bg-white"
            >
              <Heart className={isWishlisted ? 'h-4 w-4 fill-rose-500 text-rose-500' : 'h-4 w-4'} />
            </button>
          )}
        </div>
        <p className={
          'absolute bottom-3 left-3 rounded-full px-3 py-1 text-[10px] font-bold text-white ' +
          (product.stock <= 0 ? 'bg-rose-700' : product.stock <= 5 ? 'bg-amber-700' : 'bg-[#16352c]')
        }>
          {product.stock <= 0 ? 'Out of stock' : product.stock <= 5 ? `Only ${product.stock} left` : 'In stock'}
        </p>
      </div>

      <div className="px-1 pt-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold leading-snug text-stone-900">{product.name}</h3>
            <div className="mt-1.5 flex items-center gap-1.5 text-xs text-stone-500">
              <Star className="h-3.5 w-3.5 fill-[#c98a3f] text-[#c98a3f]" />
              <span>{stars.toFixed(1)}</span>
            </div>
          </div>
          <p className="shrink-0 font-display text-xl text-[#16352c]">${Number(product.price).toFixed(2)}</p>
        </div>

        {!isAdmin && (
          <div className="mt-4 flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center rounded-full border border-stone-200 bg-white p-0.5">
              <button
                type="button"
                aria-label={`Decrease ${product.name} quantity`}
                onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                className="rounded-full p-2 text-stone-500 transition hover:bg-stone-100"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="w-6 text-center text-xs font-bold text-stone-800">{quantity}</span>
              <button
                type="button"
                aria-label={`Increase ${product.name} quantity`}
                onClick={() => setQuantity((value) => Math.min(product.stock || 10, value + 1))}
                className="rounded-full p-2 text-stone-500 transition hover:bg-stone-100"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
            {product.stock > 0 ? (
              <button
                type="button"
                onClick={handleAdd}
                className={
                  'flex flex-1 items-center justify-center gap-2 rounded-full px-3 py-2.5 text-xs font-bold transition ' +
                  (added ? 'bg-[#16352c] text-white' : 'bg-[#eee7dc] text-[#16352c] hover:bg-[#16352c] hover:text-white')
                }
              >
                {added ? (
                  <>
                    <Check className="h-3.5 w-3.5" /> Added
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-3.5 w-3.5" /> Add to bag
                  </>
                )}
              </button>
            ) : (
              <button type="button" disabled className="flex flex-1 cursor-not-allowed items-center justify-center rounded-full bg-rose-100 px-3 py-2.5 text-xs font-bold text-rose-600">
                Out of stock
              </button>
            )}
          </div>
        )}

        {isAdmin && (
          <button
            type="button"
            onClick={handleDelete}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-full border border-rose-200 py-2.5 text-xs font-bold text-rose-600 transition hover:bg-rose-50"
          >
            <Trash2 className="h-3.5 w-3.5" /> Delete Product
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
