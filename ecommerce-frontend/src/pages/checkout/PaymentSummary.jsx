import { useState } from 'react'
import { useNavigate } from 'react-router'
import { LockKeyhole } from 'lucide-react'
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
    <div className="h-fit rounded-[2rem] bg-[#16352c] p-6 text-[#f8f4eb] sm:p-7 lg:sticky lg:top-24">
      <h2 className="font-display text-3xl">Payment Summary</h2>
      {paymentSummary && (
        <>
          <dl className="mt-6 space-y-3 text-sm text-[#d5e0d5]">
            <div className="flex justify-between">
              <dt>Items ({paymentSummary.totalItems ?? 0})</dt>
              <dd>${(paymentSummary.productCost ?? 0).toFixed(2)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Shipping &amp; handling</dt>
              <dd>${(paymentSummary.shippingCost ?? 0).toFixed(2)}</dd>
            </div>
            <div className="flex justify-between border-t border-white/15 pt-3">
              <dt>Total before tax</dt>
              <dd>${(paymentSummary.totalCostBeforeTax ?? 0).toFixed(2)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Estimated tax (10%)</dt>
              <dd>${(paymentSummary.tax ?? 0).toFixed(2)}</dd>
            </div>
          </dl>

          <div className="mt-5 flex items-end justify-between border-t border-white/15 pt-5">
            <span className="text-sm font-semibold">Order total</span>
            <span className="font-display text-3xl">${(paymentSummary.totalCostAfterTax ?? 0).toFixed(2)}</span>
          </div>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={submitOrder}
            className="mt-7 w-full rounded-full bg-[#d9c29e] px-5 py-3.5 text-sm font-bold text-[#16352c] transition hover:bg-[#ead8b9] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isSubmitting ? 'Placing order...' : 'Place your order'}
          </button>
          <p className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-[#aac0b1]">
            <LockKeyhole className="h-3 w-3" /> Secure market checkout
          </p>
        </>
      )}
    </div>
  )
}

export default PaymentSummary
