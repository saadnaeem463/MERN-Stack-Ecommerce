import { useEffect, useState } from 'react'
import { Header } from '@/components/Header'
import { fetchCart, getProductsByCategory } from '@/services/service'
import CategoryGrid from './CategoryGrid'
import { useParams } from 'react-router'


const CategoryPage = () => {
    const {cat}=useParams()
    console.log(cat)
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

  const fetchCategoryData = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await getProductsByCategory(cat)
      setProducts(response.data || [])
    } catch (err) {
      setError(err.message || 'Failed to load products')
      setProducts([])
    } finally {
      setLoading(false)
    }
  }
  useEffect(() => {

    fetchCategoryData()
    refreshCart()
  }, [cat])

  return (
    <>
      <Header cart={cart} />
      <div className="pt-32">
        {loading && <p className="text-center py-8">Loading products...</p>}
        {error && <p className="text-center py-8 text-red-600">Error: {error}</p>}
        {!loading && !error && products.length === 0 && <p className="text-center py-8">No products available</p>}
        {products.length > 0 && <CategoryGrid products={products}  onCartUpdated={refreshCart} />}
      </div>
    </>
  )
}

export default CategoryPage