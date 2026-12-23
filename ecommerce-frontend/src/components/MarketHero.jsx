import { motion } from 'framer-motion'
import { ArrowDownRight, ArrowUpRight, Heart, ShoppingBag, Star } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useShop } from '@/context/ShopContext'
import { getResponsiveImageUrl } from '@/lib/getImageUrl'

export function MarketHero({ product }) {
  const navigate = useNavigate()
  const { addToCart, wishlistIds, toggleWishlist, isLoggedIn, isAdmin } = useShop()
  const [notice, setNotice] = useState('')
  const isWishlisted = wishlistIds.includes(product._id)
  const productImage = product.image || product.images?.[0]
  const description = product.description?.trim()
  const rating = Number(product.rating?.stars || 0)
  const stock = Math.max(0, Number(product.stock) || 0)
  const hasRating = rating > 0

  async function handleAddToCart() {
    if (!isLoggedIn) {
      navigate('/login')
      return
    }

    try {
      await addToCart(product._id, 1)
      setNotice(`${product.name} added to your bag`)
    } catch (error) {
      console.error('Failed to add item to cart:', error)
      if (error?.message?.includes('Authentication required')) {
        navigate('/login')
        return
      }
      setNotice(error?.message || 'Could not add this item to your bag')
    }
  }

  function handleWishlist() {
    if (!isLoggedIn) {
      navigate('/login')
      return
    }
    toggleWishlist(product._id)
  }

  return (
    <motion.section
      aria-labelledby="featured-product-title"
      className="market-feature"
      initial={{ opacity: 0, y: 22 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: [0.2, 0.75, 0.25, 1] }}
    >
      <div className="market-feature__copy">
        <div className="market-feature__eyebrow">
          <span className="market-feature__index">01</span>
          <span>THE MARKET EDIT</span>
          <span className="market-feature__eyebrow-line" />
          <span>{product.category}</span>
        </div>

        <div className="market-feature__story">
          <p className="market-feature__kicker">A little more considered.</p>
          <h1 id="featured-product-title" className="market-feature__title">
            {product.name}
          </h1>
          <p className="market-feature__description">
            {description
              ? description.slice(0, 170)
              : 'Thoughtfully picked for the everyday. Meet the piece you did not know you were missing.'}
            {description?.length > 170 ? '…' : ''}
          </p>

          <div className="market-feature__details">
            <span className="market-feature__price">${Number(product.price).toFixed(2)}</span>
            <span className="market-feature__detail-divider" aria-hidden="true" />
            <span className="market-feature__rating">
              <Star aria-hidden="true" className={`h-4 w-4 ${hasRating ? 'fill-current' : ''}`} />
              <span>{hasRating ? rating.toFixed(1) : 'New find'}</span>
              <span className="market-feature__rating-label">{hasRating ? 'community rating' : 'not rated yet'}</span>
            </span>
          </div>

          {!isAdmin && (
            <div className="market-feature__actions">
              <button
                type="button"
                disabled={stock <= 0}
                onClick={handleAddToCart}
                className="market-feature__primary"
              >
                <ShoppingBag aria-hidden="true" className="h-4 w-4" />
                {stock <= 0 ? 'Currently unavailable' : 'Add to bag'}
                <ArrowUpRight aria-hidden="true" className="market-feature__button-arrow h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleWishlist}
                aria-label={isWishlisted ? `Remove ${product.name} from saved pieces` : `Save ${product.name}`}
                aria-pressed={isWishlisted}
                className="market-feature__save"
              >
                <Heart aria-hidden="true" className={isWishlisted ? 'h-4 w-4 fill-current' : 'h-4 w-4'} />
              </button>
              <button
                type="button"
                onClick={() => navigate(`/product/${product._id}`)}
                className="market-feature__view"
              >
                See the details <ArrowDownRight aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>
          )}
          {notice && <p className="market-feature__notice" role="status">{notice}</p>}
        </div>

        <div className="market-feature__footer">
          <span>GOOD OBJECTS, GOOD STORIES.</span>
          <span>SCROLL TO EXPLORE <span aria-hidden="true">↓</span></span>
        </div>
      </div>

      <div className="market-feature__visual">
        <div className="market-feature__visual-top">
          <span>CURATED FIND</span>
          <span>NO. 001</span>
        </div>
        <div className="market-feature__halo" aria-hidden="true" />
        <div className="market-feature__orbit market-feature__orbit--one" aria-hidden="true" />
        <div className="market-feature__orbit market-feature__orbit--two" aria-hidden="true" />

        <motion.button
          type="button"
          onClick={() => navigate(`/product/${product._id}`)}
          aria-label={`View ${product.name} details`}
          className="market-feature__product"
          whileHover={{ rotateX: -3, rotateY: 4, scale: 1.025 }}
          transition={{ type: 'spring', stiffness: 180, damping: 20 }}
        >
          <img
            src={getResponsiveImageUrl(productImage, 960) || '/images/products/placeholder.svg'}
            srcSet={productImage ? [480, 640, 960, 1280].map((width) => `${getResponsiveImageUrl(productImage, width)} ${width}w`).join(', ') : undefined}
            sizes="(min-width: 1280px) 42vw, (min-width: 1024px) 38vw, 100vw"
            alt={product.name}
            className="market-feature__image"
            fetchPriority="high"
          />
        </motion.button>

        <div className="market-feature__stamp" aria-hidden="true">
          <span>GOOD</span>
          <span>BY</span>
          <span>DESIGN</span>
        </div>
        <div className="market-feature__visual-bottom">
          <span>{stock > 0 ? 'IN STOCK' : 'OUT OF STOCK'}</span>
          <span>{stock} READY TO SHIP</span>
        </div>
      </div>
    </motion.section>
  )
}
