import dayjs from 'dayjs'
import { useEffect, useState } from 'react'
import { deliveryOptions } from '../../../data/deliveryOptions'
import { getDeliveryOptions, removeItemFromCart, updateDeliveryOptionForProduct,
  updateProductQuantity
 } from '@/services/service'

const OrderSummary = ({ cart, fetchCart, fetchPaymentSummary }) => {
  const [delivery, setDelivery] = useState({}) // { [productId]: selectedOptionId }
  const [editingProductId, setEditingProductId] = useState(null) // productId currently in edit mode, or null
  const [quantityDraft, setQuantityDraft] = useState('') // input value while editing

  const getDeliveryOption = async (productId) => {
    const response = await getDeliveryOptions(productId)
    setDelivery(prev => ({ ...prev, [productId]: response.data }))
  }

  const updateDeliveryOptions = async (productId, selectedOption) => {
    const response = await updateDeliveryOptionForProduct(productId, selectedOption)
    setDelivery(prev => ({ ...prev, [productId]: response.data }))
    await fetchPaymentSummary()
  }

  const deleteCartItem = async (productId) => {
    const response = await removeItemFromCart(productId)
    console.log(response)
    await fetchCart()
    await fetchPaymentSummary()
  }

  const startEditing = (productId, currentQuantity) => {
    setEditingProductId(productId)
    setQuantityDraft(String(currentQuantity))
  }

  const submitQuantityUpdate =async (productId,changedQuantity) => {
    const response=await updateProductQuantity(productId,changedQuantity)
    console.log(response)
    await fetchCart()
    await fetchPaymentSummary()
    setEditingProductId(null)
  }

  const cartProducts = cart?.cartItem?.products || []

  useEffect(() => {
    cartProducts.forEach((item) => {
      getDeliveryOption(item.product._id)
    })
  }, [cartProducts])

  return (
    <div className="space-y-6">
      {cartProducts.length > 0 &&
        cartProducts.map((item) => {
          const product = item.product
          const selectedId = delivery[product._id] || '1'
          const selectedOption = deliveryOptions.find(o => o._id === selectedId)
          const isEditing = editingProductId === product._id
          return (
            <div key={product._id} className="border border-gray-200 rounded-3xl p-5 bg-white shadow-sm">
              <div className="mb-5 text-sm font-semibold text-emerald-600">
                {selectedOption && `Delivery date: ${dayjs(selectedOption.createdAt).format('dddd, MMMM D')}`}
              </div>

              <div className="grid gap-6 md:grid-cols-[100px_minmax(0,1fr)_1fr] md:items-start">
                <img className="max-w-full max-h-[120px] mx-auto" src={product.image} />

                <div className="space-y-3">
                  <div className="text-lg font-semibold text-gray-900">{product.name}</div>
                  <div className="text-lg font-bold text-gray-900">${(product.price).toFixed(2)}</div>
                  <div className="flex flex-wrap items-center gap-3 text-sm text-gray-700">
                    {isEditing ? (
                      <span className="flex items-center gap-2">
                        Quantity:
                        <input
                          type="number"
                          min="1"
                          value={quantityDraft}
                          onChange={(e) => setQuantityDraft(e.target.value)}
                          className="w-16 rounded-lg border border-gray-300 px-2 py-1 text-sm"
                          autoFocus
                        />
                      </span>
                    ) : (
                      <span>Quantity: <span className="font-semibold text-gray-900">{item.quantity}</span></span>
                    )}

                    <button
                      className="text-emerald-600 hover:opacity-80"
                      type="button"
                      onClick={() => {
                        if (isEditing) {
                          submitQuantityUpdate(product._id,quantityDraft)
                        } else {
                          startEditing(product._id, item.quantity)
                        }
                      }}
                    >
                      Update
                    </button>

                    {!isEditing && (
                      <button className="text-emerald-600 hover:opacity-80" type="button" onClick={() => deleteCartItem(product._id)}>
                        Delete
                      </button>
                    )}
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="text-sm font-semibold text-gray-900">Choose a delivery option:</div>
                  <div className="space-y-3">
                    {deliveryOptions.map((option) => (
                      <button
                        key={option._id}
                        type="button"
                        onClick={() => updateDeliveryOptions(product._id, option._id)}
                        className={`w-full grid grid-cols-[24px_minmax(0,1fr)] gap-3 rounded-3xl border px-4 py-3 text-left ${selectedId === option._id ? 'border-emerald-600 bg-emerald-50' : 'border-gray-200 bg-white hover:bg-gray-50'}`}
                      >
                        <input
                          type="radio"
                          checked={selectedId === option._id}
                          onChange={() => {}}
                          className="mt-2 h-4 w-4 text-emerald-600"
                          name={`delivery-option-${product._id}`}
                        />
                        <div>
                          <div className="font-semibold text-gray-900">{dayjs(option.createdAt).format('dddd, MMMM D')}</div>
                          <div className="text-sm text-gray-600">{option.price > 0 ? `Shipping - $${option.price.toFixed(2)}` : 'Free Shipping'}</div>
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