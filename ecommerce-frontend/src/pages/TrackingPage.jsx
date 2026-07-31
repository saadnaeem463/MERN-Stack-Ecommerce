import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { Header } from '../components/Header'
import { fetchOrder } from '@/services/service'
import { getImageUrl } from '@/lib/getImageUrl'
import { useShop } from '@/context/ShopContext'
import {
  ArrowLeft,
  Check,
  CircleDot,
  Clock3,
  MapPin,
  PackageCheck,
  ShieldCheck,
  Truck,
} from 'lucide-react'

const stages = ['Placed', 'Packed', 'Shipped', 'Out for delivery', 'Delivered']

const TrackingPage = () => {
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useShop()

  useEffect(() => {
    if (!user) return
    const getOrder = async () => {
      try {
        if (!id) return
        setLoading(true)
        const response = await fetchOrder(user.role)
        const orders = Array.isArray(response?.data) ? response.data : []
        const foundOrder = orders.find((entry) => entry._id === id) || null

        setOrder(foundOrder)
      } catch (error) {
        console.error('Error fetching order:', error)
      } finally {
        setLoading(false)
      }
    }

    getOrder()
  }, [id, user])

  const orderItems = useMemo(() => {
    if (!order?.items?.length) return []

    // How long ago the order was placed — used to estimate progress for
    // items that haven't arrived yet.
    const createdAtMs = order?.createdAt ? new Date(order.createdAt).getTime() : Date.now()

    return order.items.map((item) => {
      // `item.status` and `item.estimatedDeliveryDate` come straight from
      // the backend (set at checkout from the delivery option you picked,
      // flipped to 'delivered' by the delivery sweep job once it's due).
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
        category: item.product?.category,
        image: getImageUrl(item.image || item.product?.image) || 'images/products/placeholder.png',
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

  // The order as a whole is only as far along as its slowest item — this
  // mirrors the exact rule the backend delivery sweep job uses to decide
  // when the whole order counts as delivered (see jobs/deliverySweep.js).
  const overallProgress = useMemo(() => {
    if (!orderItems.length) return 0
    return Math.min(...orderItems.map((item) => item.progressPercent))
  }, [orderItems])

  const deliveryDate = useMemo(() => {
    if (!orderItems.length) return null

    const latest = orderItems.reduce((max, item) => {
      if (!item.estimatedDeliveryDate) return max
      const d = new Date(item.estimatedDeliveryDate)
      return !max || d > max ? d : max
    }, null)

    if (!latest) return null

    return latest.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
    })
  }, [orderItems])

  const itemCount = orderItems.reduce((sum, item) => sum + item.quantity, 0)

  const milestones = useMemo(() => {
    const stageIndex = isOrderComplete
      ? stages.length - 1
      : Math.min(stages.length - 2, Math.floor((overallProgress / 100) * (stages.length - 1)))

    return stages.map((stage, i) => ({
      title: stage,
      complete: i <= stageIndex,
    }))
  }, [overallProgress, isOrderComplete])

  if (loading || !order) {
    return (
      <div className="min-h-screen bg-[#fffdfa]">
        <Header />
        <div className="px-4 pt-[110px] text-center text-stone-400 sm:px-6 lg:px-8">
          {loading ? 'Loading order...' : 'Order not found.'}
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#fffdfa]">
      <Header />

      <div className="mx-auto max-w-5xl px-4 pt-[110px] pb-16 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => navigate('/orders')}
          className="flex items-center gap-2 text-sm font-semibold text-stone-500 transition hover:text-[#16352c]"
        >
          <ArrowLeft className="h-4 w-4" /> All orders
        </button>

        <div className="mt-7 grid gap-7 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#b27035]">Delivery tracking</p>
            <h1 className="mt-3 font-display text-5xl leading-[0.95] text-[#16352c] sm:text-6xl">
              {deliveryDate ? (isOrderComplete ? `Delivered ${deliveryDate}` : `Arriving ${deliveryDate}`) : 'Delivery date unavailable'}
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-6 text-stone-500">
              {isOrderComplete
                ? 'All items in this order have been delivered.'
                : 'Your order is on its way. We will keep this page updated as each piece gets closer to home.'}
            </p>

            <div className="mt-8 overflow-hidden rounded-[2rem] border border-stone-200 bg-white shadow-[0_12px_36px_rgba(71,57,35,0.05)]">
              <div className="bg-[#16352c] px-6 py-6 text-[#f8f4eb] sm:px-7">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#d9c29e]">Order #{order._id}</p>
                    <p className="mt-2 text-sm text-[#d5e0d5]">
                      {itemCount} {itemCount === 1 ? 'piece' : 'pieces'} travelling to you
                    </p>
                  </div>
                  <span className="flex items-center gap-2 rounded-full bg-[#315443] px-3 py-1.5 text-xs font-bold">
                    {isOrderComplete ? <PackageCheck className="h-3.5 w-3.5" /> : <Truck className="h-3.5 w-3.5" />}
                    {isOrderComplete ? 'Delivered' : 'On its way'}
                  </span>
                </div>
              </div>
              <div className="px-6 py-7 sm:px-7">
                <div className="flex items-center gap-4">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#dce7d7] text-[#315443]">
                    <PackageCheck className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-[#16352c]">
                      {isOrderComplete ? 'Delivered to your address' : 'Moving through the local network'}
                    </p>
                    <p className="mt-1 text-xs text-stone-500">{overallProgress}% of the way there</p>
                  </div>
                </div>
                <div className="mt-6 h-2 overflow-hidden rounded-full bg-[#eee7dc]">
                  <div className="h-full rounded-full bg-[#b27035]" style={{ width: `${overallProgress}%` }} />
                </div>
                <div className="mt-2 flex justify-between text-[10px] font-bold uppercase tracking-[0.12em] text-stone-400">
                  <span>Order placed</span>
                  <span className="text-[#b27035]">{isOrderComplete ? 'Delivered' : 'Nearly there'}</span>
                  <span>Delivered</span>
                </div>
              </div>
            </div>

            <div className="mt-7 rounded-[2rem] border border-stone-200 bg-white px-6 py-6 sm:px-7">
              <h2 className="font-display text-3xl text-[#16352c]">The journey so far</h2>
              <ol className="mt-7 space-y-6">
                {milestones.map((milestone, index) => (
                  <li key={milestone.title} className="relative flex gap-4">
                    {index < milestones.length - 1 && (
                      <span className={'absolute left-[17px] top-9 h-9 w-px ' + (milestone.complete ? 'bg-[#b27035]' : 'bg-stone-200')} />
                    )}
                    {milestone.complete ? (
                      <span className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#dce7d7] text-[#315443]">
                        <Check className="h-4 w-4" />
                      </span>
                    ) : (
                      <span className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-stone-300 bg-white text-stone-400">
                        <CircleDot className="h-4 w-4" />
                      </span>
                    )}
                    <span className="pb-2">
                      <strong className="text-sm text-[#16352c]">{milestone.title}</strong>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <aside className="space-y-5 lg:pt-12">
            <div className="rounded-[2rem] bg-[#f0e8dc] p-6">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#8f552c]">Delivery promise</p>
              <h2 className="mt-3 font-display text-3xl text-[#16352c]">{deliveryDate || 'Pending'}</h2>
              <p className="mt-3 flex items-start gap-2 text-sm leading-6 text-[#5c554d]">
                <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-[#b27035]" /> Expected between 9:00 AM and 7:00 PM.
              </p>
              <p className="mt-3 flex items-start gap-2 text-sm leading-6 text-[#5c554d]">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#b27035]" /> Delivering to your saved Market Hall address.
              </p>
            </div>

            <div className="rounded-[2rem] border border-stone-200 bg-white p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl text-[#16352c]">In this delivery</h2>
                <span className="text-xs font-bold text-stone-400">{itemCount} items</span>
              </div>
              <div className="mt-5 space-y-4">
                {orderItems.map((item) => {
                  const stageIndex = item.delivered
                    ? stages.length - 1
                    : Math.min(stages.length - 2, Math.floor((item.progressPercent / 100) * (stages.length - 1)))
                  return (
                    <article key={item.key} className="flex gap-3">
                      <img src={item.image} alt={item.name} className="h-14 w-14 rounded-xl object-cover" />
                      <div className="min-w-0 flex-1">
                        {item.category && (
                          <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#b27035]">{item.category}</p>
                        )}
                        <h3 className="mt-1 truncate text-sm font-semibold text-[#16352c]">{item.name}</h3>
                        <p className="mt-1 text-xs text-stone-500">
                          Quantity {item.quantity} &middot;{' '}
                          <span className={item.delivered ? 'text-[#315443]' : 'text-[#b27035]'}>{stages[stageIndex]}</span>
                        </p>
                      </div>
                    </article>
                  )
                })}
              </div>
            </div>

            <div className="flex gap-3 rounded-[1.5rem] border border-[#cddbc7] bg-[#f2f7ee] p-5 text-sm leading-6 text-[#426054]">
              <ShieldCheck className="h-5 w-5 shrink-0 text-[#315443]" />
              <p>Your purchase remains protected until all pieces arrive safely.</p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}

export default TrackingPage
