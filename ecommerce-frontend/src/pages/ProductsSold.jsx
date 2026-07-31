import { Header } from '@/components/Header'
import {  fetchSoldProducts } from '@/services/service'
import { getImageUrl } from '@/lib/getImageUrl'
import React, { useEffect, useState } from 'react'
import { PackageCheck } from 'lucide-react'

const ProductsSold = () => {

    const [soldProducts, setSoldProducts] = useState([])
    useEffect(() => {
        const getProducts = async () => {
            try {
                const response = await fetchSoldProducts()
                const allItems = response.data.map((item) => item.product).filter(Boolean)
                // Dedupe by product._id, NOT by name — two different products
                // (different variants, different sellers) can share the same
                // name, but they can never share the same _id. Same product
                // bought across multiple orders always has the same _id, so
                // this naturally merges those into one card.
                const uniqueProductsMap = new Map()
                allItems.forEach((product) => {
                    if (product?._id) {
                        uniqueProductsMap.set(product._id, product)
                    }
                })
                const uniqueProducts = Array.from(uniqueProductsMap.values())
                setSoldProducts(uniqueProducts)
            } catch (error) {
                console.log(error)
            }
        }

        getProducts()
    }, [])

  return (
    <div className="min-h-screen bg-[#fffdfa]">
        <Header cart={{ quantity: 0 }} />
        <div className="mx-auto max-w-7xl px-4 pt-[110px] pb-16 sm:px-6 lg:px-8">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#b27035]">Your market</p>
            <h1 className="mt-2 font-display text-4xl leading-none text-[#16352c] sm:text-5xl">Products Sold</h1>

            {soldProducts.length === 0 ? (
                <div className="mt-8 flex min-h-[280px] flex-col items-center justify-center rounded-[2rem] border border-dashed border-[#d8cec0] bg-[#f7f3ec] px-6 text-center">
                    <PackageCheck className="h-7 w-7 text-[#b27035]" />
                    <h2 className="mt-4 font-display text-3xl text-[#16352c]">No products found</h2>
                </div>
            ) : (
                <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                    {soldProducts.map((product) => (
                        <div
                            key={product._id}
                            className="rounded-[1.5rem] border border-stone-200 bg-white p-4 shadow-sm"
                        >
                            <img
                                className="mb-3 h-40 w-full rounded-xl object-cover"
                                src={getImageUrl(product.image) || 'images/products/placeholder.png'}
                                alt={product.name}
                            />
                            <p className="text-base font-semibold text-stone-900">{product.name}</p>
                            <p className="mt-1 text-sm text-stone-500">
                                Quantity Sold: {product.quantitySold}
                            </p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    </div>
  )
}

export default ProductsSold
