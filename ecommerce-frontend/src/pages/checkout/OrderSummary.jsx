
import axios from 'axios'
import dayjs from 'dayjs'
import { useState } from 'react'
import { deliveryOptions } from '../../../data/deliveryOptions'

const OrderSummary = ({ cart, fetchCart }) => {
  const [selectedDelivery, setSelectedDelivery] = useState(null)

  const updateDeliveryOptions = async (productId, deliveryOptionId) => {
    // TODO: implement later
  }

  const deleteCartItem = async (productId) => {
    // TODO: implement later
  }

  const products = cart?.cartItem?.product || []

  return (
    <div className="space-y-6">
      {products.length > 0 &&
        products.map((product) => {
          return (
            <div key={product._id} className="border border-gray-200 rounded-3xl p-5 bg-white shadow-sm">
              <div className="mb-5 text-sm font-semibold text-emerald-600">
                {selectedDelivery && `Delivery date: ${dayjs(selectedDelivery.createdAt).format('dddd, MMMM D')}`}
              </div>

              <div className="grid gap-6 md:grid-cols-[100px_minmax(0,1fr)_1fr] md:items-start">
                <img className="max-w-full max-h-[120px] mx-auto" src={product.image} />

                <div className="space-y-3">
                  <div className="text-lg font-semibold text-gray-900">{product.name}</div>
                  <div className="text-lg font-bold text-gray-900">${(product.price).toFixed(2)}</div>
                  <div className="flex flex-wrap gap-3 text-sm text-gray-700">
                    <span>Quantity: <span className="font-semibold text-gray-900">{cart?.cartItem?.quantityOrdered || 0}</span></span>
                    <button className="text-emerald-600 hover:opacity-80" type="button">
                      Update
                    </button>
                    <button className="text-emerald-600 hover:opacity-80" type="button" onClick={() => deleteCartItem(product._id)}>
                      Delete
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="text-sm font-semibold text-gray-900">Choose a delivery option:</div>
                  <div className="space-y-3">
                    {/* 
                      MAP EXPLANATION:
                      deliveryOptions.map((delivery) => { ... })
                      
                      - deliveryOptions is an ARRAY of delivery option objects
                      - .map() loops through EACH item in the array
                      - "delivery" is the CURRENT item in the loop
                      - For each item, we return JSX (the button)
                      - React renders all the buttons, one for each delivery option
                    */}
                    {deliveryOptions.map((delivery) => (
                      <button
                        key={delivery._id}
                        type="button"
                        onClick={() => {
                          setSelectedDelivery(delivery)
                          updateDeliveryOptions(product._id, delivery._id)
                        }}
                        className={`w-full grid grid-cols-[24px_minmax(0,1fr)] gap-3 rounded-3xl border px-4 py-3 text-left ${selectedDelivery?._id === delivery._id ? 'border-emerald-600 bg-emerald-50' : 'border-gray-200 bg-white hover:bg-gray-50'}`}
                      >
                        <input
                          type="radio"
                          checked={selectedDelivery?._id === delivery._id}
                          onChange={() => {}}
                          className="mt-2 h-4 w-4 text-emerald-600"
                          name={`delivery-option-${product._id}`}
                        />
                        <div>
                          <div className="font-semibold text-gray-900">{dayjs(delivery.createdAt).format('dddd, MMMM D')}</div>
                          <div className="text-sm text-gray-600">{delivery.price > 0 ? `Shipping - $${delivery.price.toFixed(2)}` : 'Free Shipping'}</div>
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
