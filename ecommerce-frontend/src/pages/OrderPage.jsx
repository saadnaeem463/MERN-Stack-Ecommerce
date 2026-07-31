import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { Header } from '../components/Header'
import dayjs from 'dayjs'
import { ArrowUpRight, CheckCircle2, PackageCheck, Truck } from 'lucide-react'
import { fetchOrder } from '@/services/service'
import { getImageUrl } from '@/lib/getImageUrl'
import { useShop } from '@/context/ShopContext'

const OrderPage = () => {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()
  const { user, isAdmin } = useShop()

  useEffect(() => {
    if (!user) return
    const getOrders = async () => {
      try {
        setLoading(true)
        const response = await fetchOrder(user.role)
        setOrders(Array.isArray(response?.data) ? response.data : [])
      } catch (error) {
        console.error('Failed to fetch orders:', error)
      } finally {
        setLoading(false)
      }
    }

    getOrders()
  }, [user])

  return (
    <div className="min-h-screen bg-[#fffdfa]">
      <Header />
      <div className="mx-auto max-w-5xl px-4 pt-[110px] pb-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#b27035]">Your market ledger</p>
            <h1 className="mt-2 font-display text-5xl text-[#16352c]">
              {isAdmin ? 'All orders' : 'Orders, in motion.'}
            </h1>
            <p className="mt-3 text-sm text-stone-500">A calm record of the useful things on their way to you.</p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="rounded-full border border-stone-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#16352c] transition hover:bg-[#f7f3ec]"
          >
            Browse the hall
          </button>
        </div>

        {loading ? (
          <p className="mt-10 text-center text-stone-500">Loading orders...</p>
        ) : orders.length === 0 ? (
          <div className="mt-9 rounded-[2rem] bg-[#f7f3ec] px-7 py-16 text-center">
            <PackageCheck className="mx-auto h-7 w-7 text-[#b27035]" />
            <h2 className="mt-4 font-display text-3xl text-[#16352c]">No orders yet</h2>
            <p className="mt-2 text-sm text-stone-500">When you bring a piece home, it will appear here.</p>
          </div>
        ) : (
          <div className="mt-9 space-y-5">
            {orders.map((order) => {
              const delivered = order.status === 'delivered'
              return (
                <article
                  key={order._id}
                  className="overflow-hidden rounded-[1.75rem] border border-stone-200 bg-white shadow-[0_10px_30px_rgba(71,57,35,0.04)]"
                >
                  <div className="flex flex-col justify-between gap-4 border-b border-stone-100 px-6 py-5 sm:flex-row sm:items-center">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#b27035]">
                        Order <span className="truncate inline-block max-w-[140px] align-bottom" title={order._id}>#{order._id}</span>
                      </p>
                      <p className="mt-1 text-sm text-stone-500">
                        Placed {dayjs(order.createdAt).format('MMMM D, YYYY')}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span
                        className={
                          'flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ' +
                          (delivered ? 'bg-[#dce7d7] text-[#315443]' : 'bg-[#f1e6d3] text-[#8f552c]')
                        }
                      >
                        {delivered ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Truck className="h-3.5 w-3.5" />}
                        {delivered ? 'Delivered' : 'On its way'}
                      </span>
                      <span className="font-display text-2xl text-[#16352c]">
                        ${order.totalCostAfterTax?.toFixed(2) ?? '0.00'}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-4 p-6">
                    {order.items.map((item) => (
                      <div key={item.product?._id || item.name} className="flex items-center gap-4">
                        <img
                          src={getImageUrl(item.image) || 'images/products/placeholder.png'}
                          alt={item.name}
                          className="h-16 w-16 rounded-xl object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#b27035]">
                            {item.deliveryOption ? `Delivery option ${item.deliveryOption}` : ''}
                          </p>
                          <h2 className="mt-1 text-sm font-semibold text-stone-800">{item.name}</h2>
                          <p className="mt-1 text-xs text-stone-500">Quantity {item.quantity}</p>
                        </div>
                        <p className="text-sm font-semibold text-[#16352c]">
                          ${((item.price || 0) * item.quantity).toFixed(2)}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-col justify-between gap-3 bg-[#f7f3ec] px-6 py-4 sm:flex-row sm:items-center">
                    <p className="flex items-center gap-2 text-xs text-stone-500">
                      <Truck className="h-4 w-4 text-[#b27035]" /> Expected at your door in 3–5 market days
                    </p>
                    <button
                      type="button"
                      onClick={() => navigate(`/tracking/${order._id}`)}
                      className="flex items-center gap-2 text-sm font-bold text-[#16352c]"
                    >
                      Track delivery <ArrowUpRight className="h-4 w-4" />
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

export default OrderPage
