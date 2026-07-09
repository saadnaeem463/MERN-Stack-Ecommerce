import { addItemToCart } from '@/services/service'
import { useState } from 'react'
import { useNavigate } from 'react-router'

const Product = ({ product, onCartUpdated }) => {
  const [quantity, setQuantity] = useState(1)
  const [showSuccess, setShowSuccess] = useState(false)
  const navigate = useNavigate()
  const productId = product._id || product.id

  const addToCart = async (prod) => {
    try {
      await addItemToCart(prod._id || prod.id, quantity)
      await onCartUpdated()
      setShowSuccess(true)
      setTimeout(() => setShowSuccess(false), 2500)
    } catch (error) {
      console.error('Failed to add item to cart:', error)
      if (error?.message?.includes('Authentication required')) {
        navigate('/login')
      }
    }
  }

  return (
    <div className="relative flex flex-col border-b border-r border-gray-200 p-6">
      {/* Success Message */}
      {showSuccess && (
        <div className="absolute top-3 left-3 right-3 z-10 flex items-center gap-2 rounded-lg bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700 shadow-lg ring-1 ring-emerald-200">
          <svg className="h-5 w-5 flex-shrink-0 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
          </svg>
          Added to cart
        </div>
      )}

      <div className="mb-5 flex h-44 items-center justify-center">
        <img className="max-h-full max-w-full rounded-md" src={product.image} />
      </div>

      <div className="mb-1 min-h-[3rem] text-base font-semibold text-gray-900">{product.name}</div>

      <div className="mb-2 flex items-center">
        <img className="mr-1 w-24" src={`images/ratings/rating-${product.rating.stars * 10}.png`} />
        <div className="mt-1 text-emerald-600">{product.stock}</div>
      </div>

      <div className="mb-3 font-bold text-gray-900">${(product.price).toFixed(2)}</div>

      <div className="mb-4">
        <select
          value={quantity}
          onChange={(e) => setQuantity(Number(e.target.value))}
          className="w-full rounded-md border border-gray-300 p-2 shadow-sm"
        >
          {Array.from({ length: 10 }, (_, index) => (
            <option key={index + 1} value={index + 1}>{index + 1}</option>
          ))}
        </select>
      </div>

      <button
        className="w-full rounded-md bg-emerald-600 py-2 text-white shadow hover:bg-emerald-700"
        onClick={() => addToCart(product,quantity)}
      >
        Add to Cart
      </button>

      <button
        className="mt-2 w-full rounded-md bg-slate-600 py-2 text-white shadow hover:bg-slate-700"
        onClick={() => navigate(`/product/${productId}`)}
      >
        View Product
      </button>
    </div>
  )
}

export default Product