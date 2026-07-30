import { useEffect, useState } from 'react'
import OrderSummary from './OrderSummary'
import PaymentSummary from './PaymentSummary'
import { fetchCart, fetchPaymentSummary } from '@/services/service'

const CheckoutPage = () => {
  const [paymentSummary, setPaymentSummary] = useState(null)
  const [cart, setCart] = useState(null)

  const getCart = async () => {
    try {
      const response = await fetchCart()
      setCart(response?.data || {})
    } catch (err) {
      console.log('Failed to load Cart ', err)
    }
  }

  const getPaymentSummary = async () => {
    try {
      const response = await fetchPaymentSummary()
      setPaymentSummary(response?.data || {})
    } catch (err) {
      console.log('Failed to load Cart ', err)
    }
  }

  useEffect(() => {
    getCart()
    getPaymentSummary()
  }, [])

  const itemCount = cart?.cartItem?.products?.length || 0

  return (
    <div className="min-h-screen bg-[#fffdfa]">
      <div className="fixed top-0 left-0 right-0 z-50 border-b border-stone-200/80 bg-[#fffdfa]/95 backdrop-blur">
        <div className="w-full max-w-[1100px] mx-auto flex items-center justify-between px-6 h-[70px]">
          <a href="/" className="font-display text-2xl tracking-tight text-[#16352c]">
            Market Hall<span className="text-[#b27035]">.</span>
          </a>

          <p className="text-sm font-semibold text-[#16352c]">
            Checkout <span className="text-stone-400">({itemCount} {itemCount === 1 ? 'item' : 'items'})</span>
          </p>

          <span className="text-xs font-semibold text-[#426054]">Secure checkout</span>
        </div>
      </div>

      <div className="max-w-[1100px] mx-auto pt-[110px] pb-16 px-6">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#b27035]">The final counter</p>
        <h1 className="mt-2 font-display text-5xl text-[#16352c]">Review your order</h1>

        <div className="mt-8 grid gap-5 lg:grid-cols-[1fr_360px] items-start">
          <OrderSummary cart={cart} fetchCart={getCart} fetchPaymentSummary={getPaymentSummary} />
          <PaymentSummary paymentSummary={paymentSummary} />
        </div>
      </div>
    </div>
  )
}

export default CheckoutPage
