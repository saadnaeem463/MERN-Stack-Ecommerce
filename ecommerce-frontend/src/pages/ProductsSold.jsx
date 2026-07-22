import { Header } from '@/components/Header'
import {  fetchSoldProducts } from '@/services/service'
import React, { useEffect, useState } from 'react'

const ProductsSold = () => {

    const [soldProducts, setSoldProducts] = useState([])
    const storedUser = typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('ecommerceUser') || 'null') : null
    console.log(storedUser.role)
    useEffect(() => {
        const getProducts = async () => {
            try {
                const response = await fetchSoldProducts()
                const allItems = response.data.map((item) => item.product).filter(Boolean)
                console.log(allItems)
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
                console.log(uniqueProducts)
                setSoldProducts(uniqueProducts)
            } catch (error) {
                console.log(error)
            }
        }

        getProducts()
    }, [])

  return (
    <>
        <Header />
        <div className="mt-24 px-4 sm:px-6 lg:px-8">
            <h1 className="mb-6 text-2xl font-bold">Products Sold</h1>

            {soldProducts.length === 0 ? (
                <p className="text-gray-600">No products found.</p>
            ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                    {soldProducts.map((product) => (
                        <div
                            key={product._id}
                            className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm"
                        >
                            <img
                                className="mb-3 h-40 w-full rounded-xl object-cover"
                                src={product.image || 'images/products/placeholder.png'}
                                alt={product.name}
                            />
                            <p className="text-base font-semibold text-gray-900">{product.name}</p>
                            <p className="mt-1 text-sm text-gray-600">
                                Quantity Sold: {product.quantitySold}
                            </p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    </>
  )
}

export default ProductsSold