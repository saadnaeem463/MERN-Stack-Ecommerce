import { useEffect, useState, Fragment } from 'react'
import { Header } from '../components/Header'
import axios from 'axios'
import dayjs from 'dayjs'

const OrderPage = ({ cart }) => {
  const [orders, setOrders] = useState([])

  useEffect(() => {
    axios.get('/api/orders?expand=products').then((response) => {
      setOrders(response.data)
    })
  }, [])

  return (
    <>
      <Header cart={cart} />
      <div className="mt-24 mb-24 px-4 sm:px-6 lg:px-8">
        <div className="text-3xl font-bold mb-8">Your Orders</div>

        <div className="grid gap-12">
          {orders.map((order) => (
            <div key={order.id} className="border border-gray-200 rounded-3xl bg-white shadow-sm overflow-hidden">
              <div className="flex flex-col gap-4 p-5 border-b border-gray-200 md:flex-row md:items-center md:justify-between">
                <div className="grid gap-3 sm:grid-cols-[auto_minmax(0,1fr)]">
                  <div className="text-sm text-gray-500 font-semibold">Order Placed:</div>
                  <div>{dayjs(order.orderTimeMs).format('dddd, MMMM D')}</div>
                </div>
                <div className="grid gap-3 sm:grid-cols-[auto_minmax(0,1fr)]">
                  <div className="text-sm text-gray-500 font-semibold">Total:</div>
                  <div>${(order.totalCostCents / 100).toFixed(2)}</div>
                </div>
                <div className="grid gap-3 sm:grid-cols-[auto_minmax(0,1fr)] text-right md:text-right">
                  <div className="text-sm text-gray-500 font-semibold">Order ID:</div>
                  <div>{order.id}</div>
                </div>
              </div>

              <div className="grid gap-6 p-5 md:grid-cols-[110px_minmax(0,1fr)_220px] md:items-start">
                {order.products.map((orderProduct) => (
                  <Fragment key={orderProduct.product.id}>
                    <div className="flex items-center justify-center">
                      <img className="max-w-[110px] max-h-[110px] object-contain" src={orderProduct.product.image} />
                    </div>

                    <div className="space-y-3">
                      <div className="text-lg font-semibold text-gray-900">{orderProduct.product.name}</div>
                      <div className="text-sm text-gray-600">Arriving on: {dayjs(orderProduct.product.estimatedDeliverTimeMs).format('dddd, MMMM D')}</div>
                      <div className="text-sm text-gray-700">Quantity: {orderProduct.quantity}</div>
                      <button className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-emerald-600 rounded-lg shadow hover:bg-emerald-700">
                        <img className="w-5" src="images/icons/buy-again.png" />
                        <span>Add to Cart</span>
                      </button>
                    </div>

                    <div className="flex items-start md:justify-end">
                      <a href="tracking" className="w-full md:w-auto">
                        <button className="w-full px-4 py-3 text-sm font-semibold text-gray-900 bg-white border border-gray-300 rounded-lg shadow-sm hover:bg-gray-50">
                          Track package
                        </button>
                      </a>
                    </div>
                  </Fragment>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}

export default OrderPage