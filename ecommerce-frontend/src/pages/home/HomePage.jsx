import { Header } from '../../components/Header'
import { Sidebar } from '../../components/Sidebar'
import { MarketHero } from '../../components/MarketHero'
import { useEffect, useState } from 'react'
import { useSearchParams, Link } from 'react-router'
import { AlertCircle, Filter, PlusCircle, Sparkles } from 'lucide-react'
import ProductGrid from './ProductGrid'
import { fetchProducts, searchProducts } from '@/services/service'
import { useShop } from '@/context/ShopContext'
import { useDebounce } from '@/hooks/useDebounce'

const categories = ['Electronics', 'Clothings', 'Furniture', 'Sports', 'Kitchen']

const HomePage = () => {
  const { isLoggedIn, isAdmin } = useShop()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [activeCategory, setActiveCategory] = useState('all')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [minRating, setMinRating] = useState('')
  const [inStock, setInStock] = useState(false)
  const [sort, setSort] = useState('newest')
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState(null)
  const [retryKey, setRetryKey] = useState(0)
  const [searchParams] = useSearchParams()
  const query = searchParams.get('q') || ''
  const debouncedMinPrice = useDebounce(minPrice)
  const debouncedMaxPrice = useDebounce(maxPrice)

  useEffect(() => {
    let cancelled = false
    const filters = {
      page,
      limit: 24,
      category: activeCategory === 'all' ? undefined : activeCategory,
      minPrice: debouncedMinPrice || undefined,
      maxPrice: debouncedMaxPrice || undefined,
      minRating: minRating || undefined,
      inStock: inStock ? true : undefined,
      sort,
    }

    async function loadProducts() {
      setLoading(true)
      setError(null)
      try {
        const response = query
          ? await searchProducts(query, 24, filters)
          : await fetchProducts(2, filters)
        if (cancelled) return
        setProducts(response.data || [])
        setPagination(response.pagination || null)
      } catch (err) {
        if (cancelled) return
        console.error('Failed to load marketplace products:', err)
        setError('Check your connection and try again in a moment.')
        setProducts([])
        setPagination(null)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    loadProducts()
    return () => {
      cancelled = true
    }
  }, [query, activeCategory, debouncedMinPrice, debouncedMaxPrice, minRating, inStock, sort, page, retryKey])

  function updateFilter(setter) {
    return (event) => {
      setter(event.target.value)
      setPage(1)
    }
  }

  const handleProductDeleted = (productId) => {
    setProducts((prev) => prev.filter((p) => (p._id || p.id) !== productId))
  }

  const showHero = page === 1 && activeCategory === 'all' && !query && !minPrice && !maxPrice && !minRating && !inStock && products.length > 0
  const CatalogHeading = showHero ? 'h2' : 'h1'

  return (
    <div className="market-page w-full">
      <Header />
      <div className="flex flex-col lg:flex-row">
        <Sidebar />
        <main className="min-w-0 flex-1 px-4 py-6 sm:px-7 lg:px-10 lg:py-8">
          <div className="mx-auto max-w-[88rem]">
            {showHero && <MarketHero product={products[0]} />}

            <section id="catalog" className={showHero ? 'market-catalog mt-10' : 'market-catalog'} aria-labelledby="catalog-heading">
              <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                <div>
                  <p className="market-catalog__eyebrow">
                    {query ? 'THE SEARCH IS ON' : activeCategory === 'all' ? 'A GOOD PLACE TO START' : `THE ${activeCategory.toUpperCase()} EDIT`}
                  </p>
                  <CatalogHeading id="catalog-heading" className="market-catalog__title">
                    {query ? `Results for “${query}”` : activeCategory === 'all' ? 'Good things, found here.' : `${activeCategory}, with taste.`}
                  </CatalogHeading>
                  <p className="market-catalog__description">
                    Useful, lovely things from independent sellers. Find the piece that feels like yours.
                  </p>
                </div>
                {isLoggedIn && !isAdmin && (
                  <Link
                    to="/add-product"
                    className="market-catalog__sell inline-flex shrink-0 items-center gap-2"
                  >
                    <PlusCircle className="h-4 w-4" /> Sell a piece
                  </Link>
                )}
              </div>

              <div className="market-category-filter mt-7" aria-label="Filter collection">
                  <button
                    type="button"
                    aria-pressed={activeCategory === 'all'}
                    onClick={() => { setActiveCategory('all'); setPage(1) }}
                    className={
                      'market-category-filter__button ' +
                      (activeCategory === 'all' ? 'is-active' : '')
                    }
                  >
                    Everything
                  </button>
                  {categories.map((category) => (
                    <button
                      key={category}
                      type="button"
                      aria-pressed={activeCategory === category}
                      onClick={() => { setActiveCategory(category); setPage(1) }}
                      className={
                        'market-category-filter__button ' +
                        (activeCategory === category ? 'is-active' : '')
                      }
                    >
                      {category}
                    </button>
                  ))}
                  <span className="market-catalog__count ml-auto hidden items-center gap-2 sm:flex">
                    <Filter className="h-3.5 w-3.5" /> {pagination?.totalItems ?? products.length} pieces
                  </span>
              </div>

              <div className="market-filter-panel mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-[1fr_1fr_1fr_1fr_auto] xl:items-end">
                <label className="grid gap-1.5 text-xs font-semibold text-stone-600" htmlFor="minimum-price">
                  Minimum price
                  <input id="minimum-price" type="number" min="0" step="0.01" value={minPrice} onChange={(event) => { setMinPrice(event.target.value); setPage(1) }} placeholder="$0" className="h-10 rounded-lg border border-stone-200 bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b27035]" />
                </label>
                <label className="grid gap-1.5 text-xs font-semibold text-stone-600" htmlFor="maximum-price">
                  Maximum price
                  <input id="maximum-price" type="number" min="0" step="0.01" value={maxPrice} onChange={(event) => { setMaxPrice(event.target.value); setPage(1) }} placeholder="No limit" className="h-10 rounded-lg border border-stone-200 bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b27035]" />
                </label>
                <label className="grid gap-1.5 text-xs font-semibold text-stone-600" htmlFor="minimum-rating">
                  Minimum rating
                  <select id="minimum-rating" value={minRating} onChange={updateFilter(setMinRating)} className="h-10 rounded-lg border border-stone-200 bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b27035]">
                    <option value="">Any rating</option>
                    <option value="3">3 stars and up</option>
                    <option value="4">4 stars and up</option>
                    <option value="4.5">4.5 stars and up</option>
                  </select>
                </label>
                <label className="grid gap-1.5 text-xs font-semibold text-stone-600" htmlFor="catalog-sort">
                  Sort by
                  <select id="catalog-sort" value={sort} onChange={updateFilter(setSort)} className="h-10 rounded-lg border border-stone-200 bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b27035]">
                    <option value="newest">Recently added</option>
                    <option value="price_asc">Price: low to high</option>
                    <option value="price_desc">Price: high to low</option>
                    <option value="rating">Top rated</option>
                  </select>
                </label>
                <label className="flex min-h-10 items-center gap-2 text-sm font-medium text-stone-700">
                  <input type="checkbox" checked={inStock} onChange={(event) => { setInStock(event.target.checked); setPage(1) }} className="h-4 w-4 accent-[#16352c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b27035]" />
                  In stock
                </label>
              </div>

              {loading && (
                <div className="mt-8" role="status" aria-busy="true" aria-label="Loading products">
                  <span className="sr-only">Loading products</span>
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {Array.from({ length: 8 }, (_, index) => (
                      <div key={index} className="animate-pulse">
                        <div className="aspect-[4/4.7] rounded-3xl bg-stone-200" />
                        <div className="mt-4 h-4 w-3/4 rounded bg-stone-200" />
                        <div className="mt-2 h-4 w-1/3 rounded bg-stone-200" />
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {error && (
                <div className="market-error mt-8" role="alert">
                  <AlertCircle aria-hidden="true" className="mx-auto h-6 w-6" />
                  <p className="mt-2 font-semibold">We couldn’t load the market.</p>
                  <p className="mt-1 text-sm">{error}</p>
                  <button type="button" onClick={() => setRetryKey((key) => key + 1)} className="market-error__retry mt-4">
                    Try again
                  </button>
                </div>
              )}
              {!loading && !error && products.length === 0 && (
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
              {!loading && !error && products.length > 0 && (
                <>
                  <ProductGrid products={products} onDeleted={handleProductDeleted} />
                  {pagination && pagination.totalPages > 1 && (
                    <nav className="mt-10 flex items-center justify-center gap-4" aria-label="Product pages">
                      <button type="button" disabled={page <= 1} onClick={() => setPage((current) => current - 1)} className="rounded-full border border-stone-300 px-4 py-2 text-sm font-semibold text-stone-700 transition hover:bg-stone-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b27035] disabled:cursor-not-allowed disabled:opacity-50">
                        Previous
                      </button>
                      <span className="text-sm text-stone-600" aria-live="polite">
                        Page {pagination.page} of {pagination.totalPages}
                      </span>
                      <button type="button" disabled={page >= pagination.totalPages} onClick={() => setPage((current) => current + 1)} className="rounded-full border border-stone-300 px-4 py-2 text-sm font-semibold text-stone-700 transition hover:bg-stone-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b27035] disabled:cursor-not-allowed disabled:opacity-50">
                        Next
                      </button>
                    </nav>
                  )}
                </>
              )}
            </section>
          </div>
        </main>
      </div>
    </div>
  )
}

export default HomePage