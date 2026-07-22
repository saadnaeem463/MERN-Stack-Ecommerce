
import { Header } from '../../components/Header'
import { useEffect, useState } from 'react'
import ProductGrid from './ProductGrid'
import { fetchCart, fetchProducts } from '@/services/service'

const HomePage = () => {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [cart, setCart] = useState([])

  const refreshCart = async () => {
    try {
      const response = await fetchCart()
      setCart(response?.data || null)
    } catch (err) {
      console.error('Failed to refresh cart:', err)
    }
  }

  const fetchHomeData = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await fetchProducts()
      setProducts(response.data || [])
      console.log(response.data)
    } catch (err) {
      setError(err.message || 'Failed to load products')
      setProducts([])
    } finally {
      setLoading(false)
    }
  }
  useEffect(() => {

    fetchHomeData()
    refreshCart()
  }, [])

  return (
    <>
      <Header cart={cart} />
      <div className="pt-32">
        {loading && <p className="text-center py-8">Loading products...</p>}
        {error && <p className="text-center py-8 text-red-600">Error: {error}</p>}
        {!loading && !error && products.length === 0 && <p className="text-center py-8">No products available</p>}
        {products.length > 0 && <ProductGrid products={products}  onCartUpdated={refreshCart} />}
      </div>
    </>
  )
}

export default HomePage