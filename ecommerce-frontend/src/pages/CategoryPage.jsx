import { useEffect, useState } from 'react'
import { Header } from '@/components/Header'
import { Sidebar } from '@/components/Sidebar'
import { getProductsByCategory } from '@/services/service'
import ProductGrid from './home/ProductGrid'
import { useParams } from 'react-router'


const CategoryPage = () => {
    const {cat}=useParams()
    const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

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
  }, [cat])

  const handleProductDeleted = (productId) => {
    setProducts((prev) => prev.filter((p) => (p._id || p.id) !== productId))
  }

  return (
    <div className="min-h-screen w-full bg-[#fffdfa] text-stone-900">
      <Header />
      <div className="flex flex-col lg:flex-row">
        <Sidebar />
        <main className="min-w-0 flex-1 px-4 py-7 sm:px-7 lg:px-10 lg:py-10">
          <div className="mx-auto max-w-7xl">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#b27035]">Browsing</p>
            <h1 className="mt-2 font-display text-4xl leading-none text-[#16352c] sm:text-5xl">{cat}</h1>

            {loading && <p className="mt-10 text-center text-stone-500">Loading products...</p>}
            {error && <p className="mt-10 text-center text-red-600">Error: {error}</p>}
            {!loading && !error && products.length === 0 && (
              <div className="mt-8 flex min-h-[280px] flex-col items-center justify-center rounded-[2rem] border border-dashed border-[#d8cec0] bg-[#f7f3ec] px-6 text-center">
                <h2 className="font-display text-3xl text-[#16352c]">No products found</h2>
              </div>
            )}
            {products.length > 0 && <ProductGrid products={products} onDeleted={handleProductDeleted} />}
          </div>
        </main>
      </div>
    </div>
  )
}

export default CategoryPage
