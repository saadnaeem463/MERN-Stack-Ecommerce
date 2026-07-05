
import axios from 'axios'
import dayjs from 'dayjs'

const OrderSummary = ({ cart, deliveryOption, fetchCart }) => {
  const updateDeliveryOptions = async (productId, deliveryOptionId) => {
    await axios.put(`/api/cart-items/${productId}`, {
      deliveryOptionId: deliveryOptionId
    })
    await fetchCart()
  }

  const deleteCartItem = async (productId) => {
    await axios.delete(`/api/cart-items/${productId}`)
    await fetchCart()
  }

  return (
    <div className="space-y-6">
      {deliveryOption.length > 0 &&
        cart.map((item) => {
          const selectedDeliveryOption = deliveryOption.find((delivery) => delivery.id === item.deliveryOptionId)
          const priceString = selectedDeliveryOption?.priceCents > 0
            ? `Shipping -$${(selectedDeliveryOption.priceCents / 100).toFixed(2)}`
            : 'Free Shipping'

          return (
            <div key={item.productId} className="border border-gray-200 rounded-3xl p-5 bg-white shadow-sm">
              <div className="mb-5 text-sm font-semibold text-emerald-600">
                Delivery date: {dayjs(selectedDeliveryOption?.estimatedDeliveryTimeMs).format('dddd, MMMM D')}
              </div>

              <div className="grid gap-6 md:grid-cols-[100px_minmax(0,1fr)_1fr] md:items-start">
                <img className="max-w-full max-h-[120px] mx-auto" src={item.product.image} />

                <div className="space-y-3">
                  <div className="text-lg font-semibold text-gray-900">{item.product.name}</div>
                  <div className="text-lg font-bold text-gray-900">${(item.product.priceCents / 100).toFixed(2)}</div>
                  <div className="flex flex-wrap gap-3 text-sm text-gray-700">
                    <span>Quantity: <span className="font-semibold text-gray-900">{item.quantity}</span></span>
                    <button className="text-emerald-600 hover:opacity-80" type="button">
                      Update
                    </button>
                    <button className="text-emerald-600 hover:opacity-80" type="button" onClick={() => deleteCartItem(item.product.id)}>
                      Delete
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="text-sm font-semibold text-gray-900">Choose a delivery option:</div>
                  <div className="space-y-3">
                    {deliveryOption.map((delivery) => (
                      <button
                        key={delivery.id}
                        type="button"
                        onClick={() => updateDeliveryOptions(item.productId, delivery.id)}
                        className={`w-full grid grid-cols-[24px_minmax(0,1fr)] gap-3 rounded-3xl border px-4 py-3 text-left ${delivery.id === item.deliveryOptionId ? 'border-emerald-600 bg-emerald-50' : 'border-gray-200 bg-white hover:bg-gray-50'}`}
                      >
                        <input
                          type="radio"
                          checked={delivery.id === item.deliveryOptionId}
                          onChange={() => {}}
                          className="mt-2 h-4 w-4 text-emerald-600"
                          name={`delivery-option-${item.productId}`}
                        />
                        <div>
                          <div className="font-semibold text-gray-900">{dayjs(delivery.estimatedDeliveryTimeMs).format('dddd, MMMM D')}</div>
                          <div className="text-sm text-gray-600">{delivery.priceCents > 0 ? `Shipping -$${(delivery.priceCents / 100).toFixed(2)}` : 'Free Shipping'}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )
        })}
    </div>
  )
}

export default OrderSummary
