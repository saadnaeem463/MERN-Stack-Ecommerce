import { useState } from 'react'
import { useNavigate } from 'react-router'
import { placeOrder } from '@/services/service'

const PaymentSummary = ({ paymentSummary }) => {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const navigate = useNavigate()

  const submitOrder = async () => {
    try {
      setIsSubmitting(true)
      await placeOrder()
      navigate('/orders')
    } catch (error) {
      console.error('Order placement failed:', error)
      alert(error.message || 'Unable to place order')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="border border-gray-200 rounded-3xl bg-white p-6 shadow-sm">
      <div className="text-xl font-semibold mb-5">Payment Summary</div>
      {paymentSummary && (
        <>
          <div className="grid gap-3 text-sm text-gray-700">
            <div className="grid grid-cols-[1fr_auto]">
              <div>Items ({paymentSummary.totalItems ?? 0}):</div>
              <div className="text-right">${(paymentSummary.productCost ?? 0).toFixed(2)}</div>
            </div>
            <div className="grid grid-cols-[1fr_auto]">
              <div>Shipping &amp; handling:</div>
              <div className="text-right">${(paymentSummary.shippingCost ?? 0).toFixed(2)}</div>
            </div>
            <div className="grid grid-cols-[1fr_auto] border-t border-gray-200 pt-3">
              <div>Total before tax:</div>
              <div className="text-right">${(paymentSummary.totalCostBeforeTax ?? 0).toFixed(2)}</div>
            </div>
            <div className="grid grid-cols-[1fr_auto] text-sm">
              <div>Estimated tax (10%):</div>
              <div className="text-right">${(paymentSummary.tax ?? 0).toFixed(2)}</div>
            </div>
            <div className="grid grid-cols-[1fr_auto] text-lg font-semibold text-emerald-600 border-t border-gray-200 pt-4">
              <div>Order total:</div>
              <div className="text-right">${(paymentSummary.totalCostAfterTax ?? 0).toFixed(2)}</div>
            </div>
          </div>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={submitOrder}
            className="mt-6 w-full rounded-3xl bg-emerald-600 py-3 text-sm font-semibold text-white shadow hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-emerald-400"
          >
            {isSubmitting ? 'Placing order...' : 'Place your order'}
          </button>
        </>
      )}
    </div>
  )
}

export default PaymentSummary