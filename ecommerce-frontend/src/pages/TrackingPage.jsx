import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router'
import { Header } from '../components/Header'
import { fetchOrder } from '@/services/service'

const TrackingPage = () => {
  const [order, setOrder] = useState(null)
  const { id } = useParams()
    const storedUser = typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('ecommerceUser') || 'null') : null
    console.log(storedUser.role)
  useEffect(() => {
    const getOrder = async () => {
      try {
        if (!id) return

        const response = await fetchOrder(storedUser.role)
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

    // How long ago the order was placed — used to estimate progress for
    // items that haven't arrived yet.
    const createdAtMs = order?.createdAt ? new Date(order.createdAt).getTime() : Date.now()

    return order.items.map((item) => {
      // `item.status` and `item.estimatedDeliveryDate` come straight from
      // the backend (set at checkout from the delivery option you picked,
      // flipped to 'delivered' by the delivery sweep job once it's due).
      // This used to incorrectly check product stock instead — that had
      // nothing to do with whether YOUR order had shipped.
      const delivered = item.status === 'delivered'
      const estimatedMs = item?.estimatedDeliveryDate
        ? new Date(item.estimatedDeliveryDate).getTime()
        : createdAtMs

      // Progress bar: how far through the estimated delivery window we
      // are right now. Capped at 99% until the backend actually marks it
      // delivered, so the bar never claims "100%" prematurely.
      const totalDurationMs = Math.max(estimatedMs - createdAtMs, 1)
      const elapsedMs = Date.now() - createdAtMs
      const progressPercent = delivered
        ? 100
        : Math.max(0, Math.min(99, Math.round((elapsedMs / totalDurationMs) * 100)))

      return {
        key: item.product?._id || item.name,
        name: item.name,
        image: item.image || item.product?.image || 'images/products/placeholder.png',
        quantity: item.quantity,
        estimatedDeliveryDate: item.estimatedDeliveryDate,
        progressPercent,
        delivered,
      }
    })
  }, [order])

  const isOrderComplete = useMemo(() => {
    if (!orderItems.length) return false
    return orderItems.every((item) => item.delivered)
  }, [orderItems])

  const deliveryDate = useMemo(() => {
    if (!orderItems.length) return null

    // The order as a whole "arrives" when its slowest item does — this
    // mirrors the exact rule the backend delivery sweep job uses to decide
    // when the whole order counts as delivered (see jobs/deliverySweep.js).
    // Previously this was hardcoded to "+3 days" regardless of which
    // delivery option was actually chosen at checkout — that was the bug.
    const latest = orderItems.reduce((max, item) => {
      if (!item.estimatedDeliveryDate) return max
      const d = new Date(item.estimatedDeliveryDate)
      return !max || d > max ? d : max
    }, null)

    if (!latest) return null

    return latest.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
    })
  }, [orderItems])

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

          <div className="mb-4 text-3xl font-bold">
            {deliveryDate ? `Arriving on ${deliveryDate}` : 'Delivery date unavailable'}
          </div>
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