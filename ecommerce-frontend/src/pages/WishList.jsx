import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { Header } from '@/components/Header'
import { Heart } from 'lucide-react'
import { fetchWishList } from '@/services/service'
import { getImageUrl } from '@/lib/getImageUrl'
import { useShop } from '@/context/ShopContext'

const WishList = () => {
    const [wishlist, setWishlist] = useState([])
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState(null)
    const navigate = useNavigate()
    // Routes wishlist removal through the shared ShopContext so the heart
    // icon everywhere else (product cards, product detail page) stays in
    // sync the moment an item is removed here — instead of this page
    // keeping its own separate, disconnected copy of the wishlist state.
    const { toggleWishlist, wishlistIds } = useShop()

    useEffect(() => {
        const getList = async () => {
            try {
                const response = await fetchWishList()
                setWishlist(response.data || [])
            } catch (err) {
                console.error('Failed to load wishlist:', err)
                setError('Unable to load wishlist. Please try again.')
            } finally {
                setIsLoading(false)
            }
        }

        getList()
    }, [])

    // Keep this page's product list in sync with the shared wishlistIds —
    // if an item's id disappears from the shared context (removed here or
    // anywhere else), drop it from the visible list too.
    useEffect(() => {
        if (isLoading) return
        setWishlist((prev) => prev.filter((product) => wishlistIds.includes(product._id)))
    }, [wishlistIds, isLoading])

    const handleDelete = async (productId) => {
        try {
            await toggleWishlist(productId)
        } catch (err) {
            console.error('Failed to delete wishlist item:', err)
            setError('Unable to remove item. Please try again.')
        }
    }

    return (
        <div className="min-h-screen bg-[#fffdfa]">
            <Header cart={{ quantity: 0 }} />
            <main className="mx-auto max-w-7xl px-4 pt-[110px] pb-16 sm:px-6 lg:px-8">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#b27035]">Your market</p>
                <h1 className="mt-2 font-display text-4xl leading-none text-[#16352c] sm:text-5xl">My Wishlist</h1>
                <p className="mt-3 max-w-xl text-sm leading-6 text-stone-500">Saved products you want to revisit later.</p>

                {isLoading && <div className="mt-10 text-center text-stone-500">Loading your wishlist...</div>}
                {error && <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</div>}

                {!isLoading && wishlist.length === 0 && (
                    <div className="mt-8 flex min-h-[280px] flex-col items-center justify-center rounded-[2rem] border border-dashed border-[#d8cec0] bg-[#f7f3ec] px-6 text-center">
                        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#e7ded1] text-[#b27035]">
                            <Heart className="h-5 w-5" />
                        </span>
                        <h2 className="mt-4 font-display text-3xl text-[#16352c]">Nothing saved yet</h2>
                        <p className="mt-2 max-w-sm text-sm leading-6 text-stone-500">Your wishlist is empty. Add products to save them for later.</p>
                    </div>
                )}

                <div className="mt-8 grid grid-cols-1 gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {!isLoading && wishlist.map((product) => (
                        <article key={product._id} className="group">
                            <div
                                role="button"
                                tabIndex={0}
                                onClick={() => navigate(`/product/${product._id}`)}
                                className="relative aspect-square cursor-pointer overflow-hidden rounded-[1.5rem] bg-[#eee8dd]"
                            >
                                <img
                                    src={getImageUrl(product.image) || 'images/products/placeholder.png'}
                                    alt={product.name}
                                    className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
                                />
                                <button
                                    type="button"
                                    onClick={(e) => { e.stopPropagation(); handleDelete(product._id) }}
                                    aria-label={`Remove ${product.name} from wishlist`}
                                    className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-[#fffdfa]/90 text-[#16352c] backdrop-blur transition hover:bg-white"
                                >
                                    <Heart className="h-4 w-4 fill-rose-500 text-rose-500" />
                                </button>
                            </div>

                            <div className="mt-4">
                                <h3 className="text-sm font-semibold leading-snug text-stone-900">{product.name}</h3>
                                <p className="mt-1 text-xs text-stone-500">{product.category || product.description || 'No description available.'}</p>
                                <button
                                    onClick={() => navigate(`/product/${product._id}`)}
                                    className="mt-3 w-full rounded-full bg-[#16352c] py-2.5 text-xs font-bold text-white transition hover:bg-[#24483c]"
                                >
                                    View Product
                                </button>
                            </div>
                        </article>
                    ))}
                </div>
            </main>
        </div>
    )
}

export default WishList
