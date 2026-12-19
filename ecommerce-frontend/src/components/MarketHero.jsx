import { ArrowUpRight, Heart, ShoppingBag, Star } from 'lucide-react'
import { useNavigate } from 'react-router'
import { useShop } from '@/context/ShopContext'
import { getResponsiveImageUrl } from '@/lib/getImageUrl'

export function MarketHero({ product }) {
  const navigate = useNavigate()
  const { addToCart, wishlistIds, toggleWishlist, isLoggedIn, isAdmin } = useShop()
  const isWishlisted = wishlistIds.includes(product._id)
  const productImage = product.image || product.images?.[0]

  async function handleAddToCart() {
    if (!isLoggedIn) {
      navigate('/login')
      return
    }
    try {
      await addToCart(product._id, 1)
    } catch (error) {
      console.error('Failed to add item to cart:', error)
      if (error?.message?.includes('Authentication required')) {
        navigate('/login')
      }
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
    <section className="grid overflow-hidden rounded-[2rem] bg-[#dde4d6] lg:grid-cols-[1.05fr_0.95fr]">
      <div className="order-2 flex flex-col justify-between px-6 py-8 sm:px-10 sm:py-10 lg:order-1 lg:min-h-[390px]">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#8f552c]">The weekend edit · {product.category}</p>
          <h1 className="mt-4 max-w-md font-display text-3xl leading-[0.95] text-[#16352c] sm:text-5xl">
            Everyday objects,
            <br /> beautifully chosen.
          </h1>
          <p className="mt-5 max-w-sm text-sm leading-6 text-[#426054]">
            Practical pieces that bring a little more calm to the routines you keep.
          </p>
        </div>
        {!isAdmin && (
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={handleAddToCart}
              className="flex items-center gap-2 rounded-full bg-[#16352c] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#24483c] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <ShoppingBag className="h-4 w-4" /> {product.stock <= 0 ? 'Out of stock' : 'Add featured piece'}
            </button>
            <button
              type="button"
              onClick={handleWishlist}
              aria-label={isWishlisted ? 'Remove from saved items' : 'Save featured piece'}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[#9ba99b] text-[#16352c] transition hover:bg-white/60"
            >
              <Heart className={isWishlisted ? 'h-4 w-4 fill-rose-500 text-rose-500' : 'h-4 w-4'} />
            </button>
          </div>
        )}
      </div>
      <div className="relative order-1 min-h-[260px] overflow-hidden lg:order-2 lg:min-h-0">
        <img
          src={getResponsiveImageUrl(productImage, 960) || 'images/products/placeholder.png'}
          srcSet={productImage ? [480, 640, 960, 1280].map((width) => `${getResponsiveImageUrl(productImage, width)} ${width}w`).join(', ') : undefined}
          sizes="(min-width: 1024px) 50vw, 100vw"
          alt={product.name}
          className="h-full w-full object-cover"
        />
        <button
          type="button"
          onClick={() => navigate(`/product/${product._id}`)}
          className="absolute bottom-5 left-5 rounded-2xl bg-[#fffdfa]/90 px-4 py-3 text-left shadow-sm backdrop-blur transition hover:bg-white"
        >
          <p className="text-xs font-semibold text-stone-800">{product.name}</p>
          <div className="mt-1 flex items-center gap-1.5 text-xs text-stone-500">
            <Star className="h-3.5 w-3.5 fill-[#c98a3f] text-[#c98a3f]" />
            <span>{(product.rating?.stars || 0).toFixed(1)}</span>
            <span className="mx-1 text-stone-300">|</span>
            <span className="font-semibold text-[#16352c]">${Number(product.price).toFixed(2)}</span>
          </div>
        </button>
        <span className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full bg-[#fffdfa]/90 text-[#16352c] backdrop-blur">
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </div>
    </section>
  )
}
