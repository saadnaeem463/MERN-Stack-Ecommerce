import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { Header } from '@/components/Header'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardTitle, CardDescription } from '@/components/ui/card'
import { fetchWishList, removeFromWishList } from '@/services/service'

const WishList = () => {
    const [wishlist, setWishlist] = useState([])
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState(null)
    const navigate = useNavigate()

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

    const handleDelete = async (productId) => {
        try {
            const response=await removeFromWishList(productId)
            console.log(response.data)
            setWishlist(response.data)
        } catch (err) {
            console.error('Failed to delete wishlist item:', err)
            setError('Unable to remove item. Please try again.')
        }
    }

    return (
        <>
            <Header />
            <main className="mx-auto max-w-7xl px-4 py-8">
                <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <h1 className="text-3xl font-semibold text-slate-900">My Wishlist</h1>
                        <p className="mt-2 text-sm text-slate-600">Saved products you want to revisit later.</p>
                    </div>
                </div>

                {isLoading && <div className="text-sm text-slate-600">Loading your wishlist...</div>}
                {error && <div className="mb-6 rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</div>}

                {!isLoading && wishlist.length === 0 && (
                    <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center text-slate-700">
                        Your wishlist is empty. Add products to save them for later.
                    </div>
                )}

                <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                    {!isLoading && wishlist.map((product) => (
                        <Card key={product._id} className="overflow-hidden">
                            <div className="h-56 bg-slate-100">
                                <img
                                    src={product.image || 'images/products/placeholder.png'}
                                    alt={product.name}
                                    className="h-full w-full object-cover transition duration-300 hover:scale-105"
                                />
                            </div>

                            <CardContent className="space-y-3 px-6 py-5">
                                <CardTitle className="text-lg text-slate-900">{product.name}</CardTitle>
                                <CardDescription>{product.category || product.description || 'No description available.'}</CardDescription>
                            </CardContent>

                            <CardFooter className="flex flex-col gap-3 px-6 py-5">
                                <Button onClick={() => navigate(`/product/${product._id}`)}>View Product</Button>
                                <Button variant="destructive" onClick={() => handleDelete(product._id)}>
                                    Delete
                                </Button>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            </main>
        </>
    )
}

export default WishList
