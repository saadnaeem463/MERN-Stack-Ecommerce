import dayjs from 'dayjs'
import { useEffect, useState } from 'react'
import { Trash2 } from 'lucide-react'
import { deliveryOptions } from '../../../data/deliveryOptions'
import { getImageUrl } from '@/lib/getImageUrl'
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
    await removeItemFromCart(productId)
    await fetchCart()
    await fetchPaymentSummary()
  }

  const startEditing = (productId, currentQuantity) => {
    setEditingProductId(productId)
    setQuantityDraft(String(currentQuantity))
  }

  const submitQuantityUpdate =async (productId,changedQuantity) => {
    await updateProductQuantity(productId,changedQuantity)
    await fetchCart()
    await fetchPaymentSummary()
    setEditingProductId(null)
  }

  const cartProducts = cart?.cartItem?.products || []

  useEffect(() => {
    cartProducts.forEach((item) => {
      getDeliveryOption(item.product._id)
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cartProducts])

  if (cartProducts.length === 0) {
    return (
      <div className="rounded-[2rem] bg-[#f7f3ec] px-7 py-16 text-center">
        <h2 className="font-display text-3xl text-[#16352c]">Your cart is empty.</h2>
        <p className="mt-2 text-sm text-stone-500">Choose a piece from the hall first, then return when you're ready.</p>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      {cartProducts.map((item) => {
          const product = item.product
          const selectedId = delivery[product._id] || '1'
          const selectedOption = deliveryOptions.find(o => o._id === selectedId)
          const isEditing = editingProductId === product._id
          return (
            <div key={product._id} className="rounded-[1.75rem] border border-stone-200 bg-white p-5 shadow-sm">
              {selectedOption && (
                <div className="mb-5 text-sm font-semibold text-[#426054]">
                  Delivery date: {dayjs(selectedOption.createdAt).format('dddd, MMMM D')}
                </div>
              )}

              <div className="grid gap-6 md:grid-cols-[100px_minmax(0,1fr)_1fr] md:items-start">
                <img className="max-w-full max-h-[120px] mx-auto rounded-xl object-contain" src={getImageUrl(product.image)} />

                <div className="space-y-2">
                  <div className="text-base font-semibold text-stone-900">{product.name}</div>
                  <div className="font-display text-xl text-[#16352c]">${(product.price).toFixed(2)}</div>
                  <div className="flex flex-wrap items-center gap-3 text-sm text-stone-600">
                    {isEditing ? (
                      <span className="flex items-center gap-2">
                        Quantity:
                        <input
                          type="number"
                          min="1"
                          value={quantityDraft}
                          onChange={(e) => setQuantityDraft(e.target.value)}
                          className="w-16 rounded-lg border border-stone-300 px-2 py-1 text-sm"
                          autoFocus
                        />
                      </span>
                    ) : (
                      <span>Quantity: <span className="font-semibold text-stone-900">{item.quantity}</span></span>
                    )}

                    <button
                      className="font-semibold text-[#b27035] hover:opacity-80"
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
                      <button className="flex items-center gap-1 font-semibold text-stone-400 hover:text-rose-600" type="button" onClick={() => deleteCartItem(product._id)}>
                        <Trash2 className="h-3.5 w-3.5" /> Remove
                      </button>
                    )}
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="text-xs font-bold uppercase tracking-[0.14em] text-stone-500">Choose a delivery option</div>
                  <div className="space-y-3">
                    {deliveryOptions.map((option) => (
                      <button
                        key={option._id}
                        type="button"
                        onClick={() => updateDeliveryOptions(product._id, option._id)}
                        className={`flex w-full items-center gap-3 rounded-2xl border p-4 text-left transition ${selectedId === option._id ? 'border-[#b27035] bg-[#fdf7ee]' : 'border-stone-200 hover:border-stone-300'}`}
                      >
                        <span className={'flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ' + (selectedId === option._id ? 'border-[#b27035] bg-[#b27035]' : 'border-stone-300')} />
                        <span className="flex-1">
                          <span className="block text-sm font-semibold text-[#16352c]">{dayjs(option.createdAt).format('dddd, MMMM D')}</span>
                          <span className="block text-xs text-stone-500">{option.price > 0 ? `Shipping - $${option.price.toFixed(2)}` : 'Free Shipping'}</span>
                        </span>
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
