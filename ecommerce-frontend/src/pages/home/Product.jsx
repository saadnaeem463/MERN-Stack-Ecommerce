import { addItemToCart, deleteProduct } from '@/services/service'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { Trash2 } from 'lucide-react'

const Product = ({ product, onCartUpdated, onDeleted }) => {
  const [quantity, setQuantity] = useState(1)
  const [showSuccess, setShowSuccess] = useState(false)
  const [isDeleted, setIsDeleted] = useState(false)
  const navigate = useNavigate()
  const productId = product._id || product.id
  const [thisProduct, setThisProduct] = useState(product)
  const [errorMessage, setErrorMessage] = useState('') // new

  const storedUser = typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('ecommerceUser') || 'null') : null
  const isAdmin = storedUser?.role === 'admin'

  useEffect(() => {
    setThisProduct(product)
  }, [productId])

  const updatedProduct = async (id = productId) => {
    try {
      const response = await fetch(`/api/products/${id}`, {
        credentials: 'include',
      })
      const data = await response.json()

      if (response.ok) {
        setThisProduct(data.data || data.product || data)
      }
    } catch (error) {
      console.error('Failed to refresh product:', error)
    }
  }

  const addToCart = async (prod) => {
    try {
      const selectedQuantity = quantity
      await addItemToCart(prod._id || prod.id, selectedQuantity)
      await onCartUpdated?.()
      await updatedProduct(prod._id || prod.id)
      setShowSuccess(true)
      setTimeout(() => setShowSuccess(false), 2500)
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

  const handleDeleteProduct = async () => {
    if (!window.confirm(`Delete "${thisProduct.name}"? This can't be undone.`)) return

    try {
      await deleteProduct(productId)
      setIsDeleted(true)
      onDeleted?.(productId)
    } catch (error) {
      console.error('Failed to delete product:', error)
      setErrorMessage(error?.message || 'Failed to delete product')
      setTimeout(() => setErrorMessage(''), 3000)
    }
  }

  if (isDeleted) return null

  return (
    <div className="relative flex flex-col rounded-lg border border-gray-200 bg-white p-6 shadow-md transition-shadow hover:shadow-lg">
      {/* Success Message */}
      {showSuccess && (
        <div className="absolute top-3 left-3 right-3 z-10 flex items-center gap-2 rounded-lg bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700 shadow-lg ring-1 ring-emerald-200 animate-in fade-in duration-300">
          <svg className="h-5 w-5 flex-shrink-0 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
          </svg>
          Added to cart
        </div>
      )}

      {/* Error Message */}
      {errorMessage && (
        <div className="absolute top-3 left-3 right-3 z-10 flex items-center gap-2 rounded-lg bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 shadow-lg ring-1 ring-red-200 animate-in fade-in duration-300">
          <svg className="h-5 w-5 flex-shrink-0 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
          </svg>
          {errorMessage}
        </div>
      )}

      <div className="mb-6 flex h-48 items-center justify-center bg-gray-50 rounded-md">
        <img className="max-h-full max-w-full rounded-md object-contain" src={thisProduct.image} />
      </div>

      <div className="mb-2 min-h-[3rem] text-lg font-bold text-gray-900 line-clamp-2">{thisProduct.name}</div>

      <div className="mb-3 flex items-center gap-2">
        <img className="w-20" src={`images/ratings/rating-${thisProduct.rating.stars * 10}.png`} />
        <span className="text-sm font-medium text-gray-600">({thisProduct.stock} in stock)</span>
      </div>

      <div className="mb-5 text-2xl font-bold text-emerald-600">${(thisProduct.price).toFixed(2)}</div>

      {thisProduct.stock > 0 && (
        <div className="mb-4">
          <label className="mb-2 block text-sm font-medium text-gray-700">Quantity:</label>
          <select
            value={quantity}
            onChange={(e) => setQuantity(Number(e.target.value))}
            className="w-full rounded-md border border-gray-300 p-2.5 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          >
            {Array.from({ length: 10 }, (_, index) => (
              <option key={index + 1} value={index + 1}>{index + 1}</option>
            ))}
          </select>
        </div>
      )}

      {thisProduct.stock > 0 && (
        <button
          className="mb-2 w-full rounded-md bg-emerald-600 py-2.5 font-semibold text-white shadow transition-all hover:bg-emerald-700 active:scale-95"
          onClick={() => addToCart(thisProduct)}
        >
          Add to Cart
        </button>
      )}
      
      {thisProduct.stock <= 0 && (
        <button
          disabled
          className="mb-2 w-full rounded-md bg-red-600 py-2.5 font-semibold text-white shadow opacity-75 cursor-not-allowed"
        >
          Out of Stock
        </button>
      )}

      <button
        className="w-full rounded-md bg-gray-700 py-2.5 font-semibold text-white shadow transition-all hover:bg-gray-800 active:scale-95"
        onClick={() => navigate(`/product/${productId}`)}
      >
        View Details
      </button>

      {isAdmin && (
        <button
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-md border border-red-600 py-2.5 font-semibold text-red-600 shadow-sm transition-all hover:bg-red-50 active:scale-95"
          onClick={handleDeleteProduct}
        >
          <Trash2 size={16} /> Delete Product
        </button>
      )}
    </div>
  )
}

export default Product