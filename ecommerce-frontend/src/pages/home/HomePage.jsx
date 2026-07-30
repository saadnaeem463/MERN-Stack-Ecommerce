import { Header } from '../../components/Header'
import { Sidebar } from '../../components/Sidebar'
import { MarketHero } from '../../components/MarketHero'
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams, Link } from 'react-router'
import { Filter, PlusCircle, Sparkles } from 'lucide-react'
import ProductGrid from './ProductGrid'
import { fetchProducts, searchProducts } from '@/services/service'
import { useShop } from '@/context/ShopContext'

const categories = ['Electronics', 'Clothings', 'Furniture', 'Sports', 'Kitchen']

const HomePage = () => {
  const { isLoggedIn, isAdmin } = useShop()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [activeCategory, setActiveCategory] = useState('all')
  const [searchParams] = useSearchParams()
  const query = searchParams.get('q') || ''

  // Runs the full catalog fetch when there's no active search, and the
  // real backend search (same endpoint the Header dropdown uses, just a
  // bigger limit) when there is — no client-side filtering of the whole
  // catalog anymore.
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

  const handleProductDeleted = (productId) => {
    setProducts((prev) => prev.filter((p) => (p._id || p.id) !== productId))
  }

  const visibleProducts = useMemo(() => {
    if (activeCategory === 'all') return products
    return products.filter((p) => p.category === activeCategory)
  }, [products, activeCategory])

  const showHero = activeCategory === 'all' && !query && products.length > 0

  return (
    <div className="min-h-screen w-full bg-[#fffdfa] text-stone-900">
      <Header />
      <div className="flex flex-col lg:flex-row">
        <Sidebar />
        <main className="min-w-0 flex-1 px-4 py-7 sm:px-7 lg:px-10 lg:py-10">
          <div className="mx-auto max-w-7xl">
            {showHero && <MarketHero product={products[0]} />}

            <section id="catalog" className={showHero ? 'mt-12' : 'mt-0'} aria-labelledby="catalog-heading">
              <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#b27035]">
                    {query ? 'Search results' : activeCategory === 'all' ? 'The market hall' : activeCategory}
                  </p>
                  <h1 id="catalog-heading" className="mt-2 font-display text-4xl leading-none text-[#16352c] sm:text-5xl">
                    {query ? `Results for "${query}"` : activeCategory === 'all' ? 'Fresh finds for your everyday' : activeCategory}
                  </h1>
                  <p className="mt-3 max-w-xl text-sm leading-6 text-stone-500">
                    A considered mix of useful objects, well made and ready to ship.
                  </p>
                </div>
                {isLoggedIn && !isAdmin && (
                  <Link
                    to="/add-product"
                    className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#16352c] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#24483c]"
                  >
                    <PlusCircle className="h-4 w-4" /> Sell a piece
                  </Link>
                )}
              </div>

              {!query && (
                <div className="mt-8 flex flex-wrap items-center gap-2" aria-label="Filter collection">
                  <button
                    type="button"
                    onClick={() => setActiveCategory('all')}
                    className={
                      'rounded-full px-4 py-2 text-sm font-semibold transition ' +
                      (activeCategory === 'all' ? 'bg-[#16352c] text-white' : 'bg-[#eee7dc] text-[#5c554d] hover:bg-[#e3d9c9]')
                    }
                  >
                    All things
                  </button>
                  {categories.map((category) => (
                    <button
                      key={category}
                      type="button"
                      onClick={() => setActiveCategory(category)}
                      className={
                        'rounded-full px-4 py-2 text-sm font-semibold transition ' +
                        (activeCategory === category ? 'bg-[#16352c] text-white' : 'bg-[#eee7dc] text-[#5c554d] hover:bg-[#e3d9c9]')
                      }
                    >
                      {category}
                    </button>
                  ))}
                  <span className="ml-auto hidden items-center gap-2 text-xs font-medium text-stone-400 sm:flex">
                    <Filter className="h-3.5 w-3.5" /> {visibleProducts.length} pieces
                  </span>
                </div>
              )}

              {loading && <p className="mt-10 text-center text-stone-500">Loading products...</p>}
              {error && <p className="mt-10 text-center text-red-600">Error: {error}</p>}
              {!loading && !error && visibleProducts.length === 0 && (
                <div className="mt-8 flex min-h-[280px] flex-col items-center justify-center rounded-[2rem] border border-dashed border-[#d8cec0] bg-[#f7f3ec] px-6 text-center">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#e7ded1] text-[#b27035]">
                    <Sparkles className="h-5 w-5" />
                  </span>
                  <h2 className="mt-4 font-display text-3xl text-[#16352c]">No pieces found</h2>
                  <p className="mt-2 max-w-sm text-sm leading-6 text-stone-500">
                    Try another search, or explore a different corner of the hall.
                  </p>
                </div>
              )}
              {!loading && !error && visibleProducts.length > 0 && (
                <ProductGrid products={visibleProducts} onDeleted={handleProductDeleted} />
              )}
            </section>
          </div>
        </main>
      </div>
    </div>
  )
}

export default HomePage