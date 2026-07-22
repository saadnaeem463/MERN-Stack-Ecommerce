import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { Header } from '../components/Header'
import dayjs from 'dayjs'
import { fetchOrder } from '@/services/service'

const OrderPage = () => {
  const [orders, setOrders] = useState([])
  const navigate = useNavigate()
    const storedUser = typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('ecommerceUser') || 'null') : null
    console.log(storedUser.role)

  useEffect(() => {
    const getOrders = async () => {
      try {
        const response = await fetchOrder(storedUser.role)
        setOrders(Array.isArray(response?.data) ? response.data : [])
      } catch (error) {
        console.error('Failed to fetch orders:', error)
      }
    }

    getOrders()
  }, [])

  return (
    <>
      <Header cart={{ quantity: 0 }} />
      <div className="mt-24 mb-24 px-4 sm:px-6 lg:px-8">
        <div className="mb-8 text-3xl font-bold">Your Orders</div>

        {orders.length === 0 ? (
          <div className="rounded-3xl border border-gray-200 bg-white p-8 text-center text-gray-700 shadow-sm">
            No orders found yet.
          </div>
        ) : (
          <div className="space-y-8">
            {orders.map((order) => (
              <div key={order._id} className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm">
                <div className="border-b border-gray-200 px-5 py-4 sm:flex sm:items-center sm:justify-between">
                  <div>
                    <div className="text-lg font-semibold text-gray-900">Order #{order._id}</div>
                    <div className="text-sm text-gray-600">Placed on {dayjs(order.createdAt).format('MMMM D, YYYY')}</div>
                  </div>
                  <div className="mt-3 text-right sm:mt-0">
                    <div className="text-sm text-gray-600">Items: {order.totalItems}</div>
                    <div className="text-lg font-semibold text-gray-900">${order.totalCostAfterTax?.toFixed(2) ?? '0.00'}</div>
                  </div>
                </div>

                <div className="grid gap-6 p-5">
                  {order.items.map((item) => (
                    <div key={item.product?._id || item.name} className="grid gap-4 rounded-3xl border border-gray-200 p-4 md:grid-cols-[100px_minmax(0,1fr)_160px] md:items-center">
                      <div className="flex items-center justify-center">
                        <img className="max-h-24 max-w-full object-contain" src={item.image || 'images/products/placeholder.png'} alt={item.name} />
                      </div>
                      <div className="space-y-2">
                        <div className="text-lg font-semibold text-gray-900">{item.name}</div>
                        <div className="text-sm text-gray-600">Quantity: {item.quantity}</div>
                        <div className="text-sm text-gray-600">Delivery option: {item.deliveryOption}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm text-gray-700">${item.price?.toFixed(2) ?? '0.00'}</div>
                        <div className="mt-2 text-sm text-gray-600">Subtotal: ${(item.price * item.quantity).toFixed(2)}</div>
                        <button
                          onClick={() => navigate(`/tracking/${order._id}`)}
                          className="mt-3 inline-block rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow hover:bg-blue-700 transition-all"
                        >
                          Track Order
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  )
}

export default OrderPage