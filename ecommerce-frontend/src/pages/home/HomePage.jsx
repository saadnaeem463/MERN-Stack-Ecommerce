import { Header } from '../../components/Header'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import ProductGrid from './ProductGrid'
import { fetchCart, fetchProducts, searchProducts } from '@/services/service'

const HomePage = () => {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [cart, setCart] = useState([])
  const [searchParams] = useSearchParams()
  const query = searchParams.get('q') || ''

  const refreshCart = async () => {
    try {
      const response = await fetchCart()
      setCart(response?.data || null)
    } catch (err) {
      console.error('Failed to refresh cart:', err)
    }
  }

  // Runs the full catalog fetch when there's no active search, and the
  // real backend search (same endpoint the Header dropdown uses, just a
  // bigger limit) when there is — no more filtering the whole catalog
  // in the browser.
  const fetchHomeData = async (currentQuery) => {
    try {
      setLoading(true)
      setError(null)
      const response = currentQuery
        ? await searchProducts(currentQuery, 30)
        : await fetchProducts()
      setProducts(response.data || [])
    } catch (err) {
      setError(err.message || 'Failed to load products')
      setProducts([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchHomeData(query)
  }, [query])

  useEffect(() => {
    refreshCart()
  }, [])

  return (
    <>
      <Header cart={cart} />
      <div className="pt-32">
        {loading && <p className="text-center py-8">Loading products...</p>}
        {error && <p className="text-center py-8 text-red-600">Error: {error}</p>}
        {query && !loading && !error && (
          <p className="px-4 pb-4 text-sm text-gray-500">
            {products.length} result{products.length !== 1 ? 's' : ''} for "{query}"
          </p>
        )}
        {!loading && !error && products.length === 0 && <p className="text-center py-8">No products available</p>}
        {products.length > 0 && <ProductGrid products={products} onCartUpdated={refreshCart} />}
      </div>
    </>
  )
}

export default HomePage