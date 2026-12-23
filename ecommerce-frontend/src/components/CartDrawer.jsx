import { AnimatePresence, motion } from 'framer-motion'
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react'
import { useNavigate } from 'react-router'
import { useShop } from '@/context/ShopContext'
import { getImageUrl } from '@/lib/getImageUrl'

export function CartDrawer() {
  const navigate = useNavigate()
  const { cartOpen, setCartOpen, cartProducts, updateCartQuantity, removeCartItem } = useShop()

  const subtotal = cartProducts.reduce(
    (total, item) => total + (item.product?.price || 0) * item.quantity,
    0
  )

  function handleCheckout() {
    setCartOpen(false)
    navigate('/checkout')
  }

  return (
    <AnimatePresence>
      {cartOpen && (
        <>
          <motion.button
            type="button"
            aria-label="Close shopping bag"
            className="fixed inset-0 z-40 cursor-default bg-stone-950/35"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCartOpen(false)}
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="bag-title"
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col bg-[#fffdfa] shadow-2xl"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
          >
            <header className="flex items-center justify-between border-b border-stone-200 px-6 py-5">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#b27035]">Your selection</p>
                <h2 id="bag-title" className="mt-1 font-display text-3xl text-[#16352c]">
                  Shopping bag
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Close shopping bag"
                className="rounded-full p-2 text-stone-500 transition hover:bg-stone-100 hover:text-stone-900"
              >
                <X className="h-5 w-5" />
              </button>
            </header>

            {cartProducts.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#eee7dc] text-[#16352c]">
                  <ShoppingBag className="h-6 w-6" />
                </span>
                <h3 className="mt-5 font-display text-2xl text-[#16352c]">Your bag is empty</h3>
                <p className="mt-2 text-sm leading-6 text-stone-500">Keep browsing the hall for useful, beautiful things.</p>
                <button
                  type="button"
                  onClick={() => setCartOpen(false)}
                  className="mt-6 rounded-full bg-[#16352c] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#24483c]"
                >
                  Continue shopping
                </button>
              </div>
            ) : (
              <>
                <div className="flex-1 space-y-5 overflow-y-auto px-6 py-6">
                  {cartProducts.map((item) => {
                    const product = item.product
                    if (!product) return null
                    return (
                      <article key={product._id} className="flex gap-4">
                        <img
                          src={getImageUrl(product.image) || '/images/products/placeholder.svg'}
                          alt={product.name}
                          className="h-20 w-20 rounded-xl object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex justify-between gap-3">
                            <div>
                              <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#b27035]">
                                {product.category}
                              </p>
                              <h3 className="mt-1 text-sm font-semibold text-stone-800">{product.name}</h3>
                            </div>
                            <p className="text-sm font-semibold text-[#16352c]">
                              ${(product.price * item.quantity).toFixed(2)}
                            </p>
                          </div>
                          <div className="mt-3 flex items-center justify-between">
                            <div className="flex items-center rounded-full border border-stone-200 bg-white p-0.5">
                              <button
                                type="button"
                                aria-label={`Decrease ${product.name} quantity`}
                                onClick={() => updateCartQuantity(product._id, item.quantity - 1)}
                                className="rounded-full p-1 text-stone-500 transition hover:bg-stone-100"
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <span className="w-7 text-center text-xs font-semibold text-stone-800">{item.quantity}</span>
                              <button
                                type="button"
                                aria-label={`Increase ${product.name} quantity`}
                                onClick={() => updateCartQuantity(product._id, item.quantity + 1)}
                                className="rounded-full p-1 text-stone-500 transition hover:bg-stone-100"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeCartItem(product._id)}
                              className="flex items-center gap-1 text-xs font-medium text-stone-400 transition hover:text-rose-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" /> Remove
                            </button>
                          </div>
                        </div>
                      </article>
                    )
                  })}
                </div>
                <footer className="border-t border-stone-200 bg-[#f7f3ec] p-6">
                  <div className="flex items-center justify-between text-sm text-stone-600">
                    <span>Subtotal</span>
                    <span className="font-display text-2xl text-[#16352c]">${subtotal.toFixed(2)}</span>
                  </div>
                  <p className="mt-2 text-xs text-stone-500">Shipping and taxes calculated at checkout.</p>
                  <button
                    type="button"
                    onClick={handleCheckout}
                    className="mt-5 w-full rounded-full bg-[#b27035] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#925929]"
                  >
                    Continue to checkout
                  </button>
                </footer>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
