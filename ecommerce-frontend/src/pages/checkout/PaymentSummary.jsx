const PaymentSummary = ({ paymentSummary }) => {
  return (
    <div className="border border-gray-200 rounded-3xl bg-white p-6 shadow-sm">
      <div className="text-xl font-semibold mb-5">Payment Summary</div>
      {paymentSummary && (
        <>
          <div className="grid gap-3 text-sm text-gray-700">
            <div className="grid grid-cols-[1fr_auto]">
              <div>Items ({paymentSummary.totalItems}):</div>
              <div className="text-right">${(paymentSummary.productCostCents / 100).toFixed(2)}</div>
            </div>
            <div className="grid grid-cols-[1fr_auto]">
              <div>Shipping &amp; handling:</div>
              <div className="text-right">${(paymentSummary.shippingCostCents / 100).toFixed(2)}</div>
            </div>
            <div className="grid grid-cols-[1fr_auto] border-t border-gray-200 pt-3">
              <div>Total before tax:</div>
              <div className="text-right">${(paymentSummary.totalCostBeforeTaxCents / 100).toFixed(2)}</div>
            </div>
            <div className="grid grid-cols-[1fr_auto] text-sm">
              <div>Estimated tax (10%):</div>
              <div className="text-right">${(paymentSummary.taxCents / 100).toFixed(2)}</div>
            </div>
            <div className="grid grid-cols-[1fr_auto] text-lg font-semibold text-emerald-600 border-t border-gray-200 pt-4">
              <div>Order total:</div>
              <div className="text-right">${(paymentSummary.totalCostCents / 100).toFixed(2)}</div>
            </div>
          </div>

          <button className="mt-6 w-full rounded-3xl bg-emerald-600 py-3 text-sm font-semibold text-white shadow hover:bg-emerald-700">
            Place your order
          </button>
        </>
      )}
    </div>
  )
}

export default PaymentSummary
