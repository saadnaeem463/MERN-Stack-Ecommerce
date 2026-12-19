import { useEffect, useState } from 'react'
import { Header } from '@/components/Header'
import { Sidebar } from '@/components/Sidebar'
import { getProductsByCategory } from '@/services/service'
import ProductGrid from './home/ProductGrid'
import { useParams } from 'react-router'


const CategoryPage = () => {
  const { cat } = useParams()
  const [catalog, setCatalog] = useState(null)
  const [pageState, setPageState] = useState({ category: cat, page: 1 })
  const page = pageState.category === cat ? pageState.page : 1
  const isCurrentPage = catalog?.category === cat && catalog?.page === page
  const products = isCurrentPage ? catalog.products : []
  const pagination = isCurrentPage ? catalog.pagination : null
  const loading = !isCurrentPage
  const error = isCurrentPage ? catalog.error : null

  useEffect(() => {
    let cancelled = false
    getProductsByCategory(cat, { page, limit: 24, sort: 'newest' })
      .then((response) => {
        if (!cancelled) {
          setCatalog({
            category: cat,
            page,
            products: response.data || [],
            pagination: response.pagination || null,
            error: null,
          })
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setCatalog({
            category: cat,
            page,
            products: [],
            pagination: null,
            error: err.message || 'Failed to load products',
          })
        }
      })
    return () => {
      cancelled = true
    }
  }, [cat, page])

  const handleProductDeleted = (productId) => {
    setCatalog((current) => current && current.category === cat
      ? { ...current, products: current.products.filter((product) => (product._id || product.id) !== productId) }
      : current)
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

            {loading && (
              <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" role="status" aria-busy="true" aria-label="Loading products">
                {Array.from({ length: 8 }, (_, index) => <div key={index} className="aspect-[4/4.7] animate-pulse rounded-3xl bg-stone-200" />)}
              </div>
            )}
            {error && <p className="mt-10 text-center text-red-600" role="alert">Error: {error}</p>}
            {!loading && !error && products.length === 0 && (
              <div className="mt-8 flex min-h-[280px] flex-col items-center justify-center rounded-[2rem] border border-dashed border-[#d8cec0] bg-[#f7f3ec] px-6 text-center">
                <h2 className="font-display text-3xl text-[#16352c]">No products found</h2>
              </div>
            )}
            {!loading && !error && products.length > 0 && (
              <>
                <ProductGrid products={products} onDeleted={handleProductDeleted} />
                {pagination && pagination.totalPages > 1 && (
                  <nav className="mt-10 flex items-center justify-center gap-4" aria-label="Product pages">
                    <button type="button" disabled={page <= 1} onClick={() => { setCatalog(null); setPageState({ category: cat, page: page - 1 }) }} className="rounded-full border border-stone-300 px-4 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-50">
                      Previous
                    </button>
                    <span className="text-sm text-stone-600" aria-live="polite">
                      Page {pagination.page} of {pagination.totalPages}
                    </span>
                    <button type="button" disabled={page >= pagination.totalPages} onClick={() => { setCatalog(null); setPageState({ category: cat, page: page + 1 }) }} className="rounded-full border border-stone-300 px-4 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-50">
                      Next
                    </button>
                  </nav>
                )}
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}

export default CategoryPage
