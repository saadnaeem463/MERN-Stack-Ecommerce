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
      console.log(cart)
      console.log('Failed to load Cart ', err)
    }
  }

  const getPaymentSummary = async () => {
    try {
      const response = await fetchPaymentSummary()
      setPaymentSummary(response?.data || {})
      console.log(paymentSummary)
    } catch (err) {
      console.log('Failed to load Cart ', err)
    }
  }

  useEffect(() => {
    getCart()
    getPaymentSummary()
  }, [])

  return (
    <>
      <div className="fixed top-0 left-0 right-0 z-50 bg-white shadow-sm">
        <div className="w-full max-w-[1100px] mx-auto flex items-center justify-between px-6 h-16">
          <div className="w-[200px] sm:w-auto">
            <a href="/" className="inline-flex items-center gap-2">
              <img className="hidden sm:block h-6" src="images/logo.png" />
              <img className="block sm:hidden h-6" src="images/mobile-logo.png" />
            </a>
          </div>

          <div className="flex-1 flex justify-center text-lg sm:text-xl font-medium">
            Checkout (<a className="text-emerald-600 hover:opacity-80" href="/">3 items</a>)
          </div>

          <div className="w-[200px] flex items-center justify-end">
            <img className="h-8" src="images/icons/checkout-lock-icon.png" />
          </div>
        </div>
      </div>

      <div className="max-w-[1100px] mx-auto mt-24 mb-24 px-6">
        <div className="text-2xl font-bold mb-5">Review your order</div>

        <div className="grid gap-4 lg:grid-cols-[1fr_350px] items-start">
          <OrderSummary cart={cart} fetchCart={getCart} fetchPaymentSummary={getPaymentSummary} />
          <PaymentSummary paymentSummary={paymentSummary} />
        </div>
      </div>
    </>
  )
}

export default CheckoutPage