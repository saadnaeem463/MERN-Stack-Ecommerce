import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router'
import { Header } from '../components/Header'
import { fetchOrder } from '@/services/service'

const TrackingPage = () => {
  const [order, setOrder] = useState(null)
  const { id } = useParams()

  useEffect(() => {
    const getOrder = async () => {
      try {
        if (!id) return

        const response = await fetchOrder()
        const orders = Array.isArray(response?.data) ? response.data : []
        const foundOrder = orders.find((entry) => entry._id === id) || null

        setOrder(foundOrder)
      } catch (error) {
        console.error('Error fetching order:', error)
      }
    }

    getOrder()
  }, [id])

  const orderItems = useMemo(() => {
    if (!order?.items?.length) return []

    return order.items.map((item) => {
      const stock = Number(item?.product?.stock ?? 0)
      const quantity = Math.max(Number(item?.quantity ?? 1), 1)
      const progressPercent = stock <= 0 ? 0 : Math.min(100, Math.round((stock / quantity) * 100))

      return {
        key: item.product?._id || item.name,
        name: item.name,
        image: item.image || item.product?.image || 'images/products/placeholder.png',
        quantity: item.quantity,
        progressPercent,
        delivered: progressPercent >= 100,
      }
    })
  }, [order])

  const isOrderComplete = useMemo(() => {
    if (!orderItems.length) return false
    return orderItems.every((item) => item.delivered)
  }, [orderItems])

  const deliveryDate = useMemo(() => {
    const base = order?.createdAt ? new Date(order.createdAt) : new Date()
    const d = new Date(base.getTime() + 3 * 24 * 60 * 60 * 1000)
    return d.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
    })
  }, [order])

  if (!order) {
    return (
      <>
        <Header />
        <div className="mt-24 px-4 sm:px-6 lg:px-8">Loading order...</div>
      </>
    )
  }

  return (
    <>
      <Header />

      <div className="mt-24 mb-24 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
          <a href="/orders" className="mb-6 inline-block font-semibold text-emerald-600 hover:opacity-80">
            View all orders
          </a>

          <div className="mb-4 text-3xl font-bold">Arriving on {deliveryDate}</div>
          <div className="mb-1 text-base text-gray-700">Order #{order._id}</div>
          <div className="mb-6 text-base text-gray-700">
            {isOrderComplete ? 'All items in this order have been delivered.' : 'Tracking each item in this order.'}
          </div>

          <div className="space-y-4">
            {orderItems.map((item) => (
              <div key={item.key} className="rounded-2xl border border-gray-200 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="text-base font-semibold text-gray-900">{item.name}</div>
                  <div className={`text-sm font-medium ${item.delivered ? 'text-emerald-600' : 'text-gray-600'}`}>
                    {item.delivered ? 'Delivered' : 'In progress'}
                  </div>
                </div>

                <div className="mt-3 flex items-center gap-4">
                  <img
                    className="h-16 w-16 rounded-xl object-cover"
                    src={item.image}
                    alt={item.name}
                  />
                  <div className="flex-1">
                    <div className="mb-2 text-sm text-gray-600">Quantity: {item.quantity}</div>
                    <div className="h-2 w-full overflow-hidden rounded-full border border-gray-300">
                      <div
                        className="h-full rounded-full bg-emerald-600"
                        style={{ width: `${item.progressPercent}%` }}
                      />
                    </div>
                    <div className="mt-2 text-sm text-gray-600">Progress: {item.progressPercent}%</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}

export default TrackingPage