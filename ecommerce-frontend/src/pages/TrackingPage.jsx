import { Header } from '../components/Header'

const TrackingPage = () => {
  return (
    <>
      <Header />

      <div className="mt-24 mb-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
          <a href="/orders" className="inline-block text-emerald-600 font-semibold hover:opacity-80 mb-6">
            View all orders
          </a>

          <div className="text-3xl font-bold mb-4">Arriving on Monday, June 13</div>
          <div className="text-base text-gray-700 mb-1">Black and Gray Athletic Cotton Socks - 6 Pairs</div>
          <div className="text-base text-gray-700 mb-6">Quantity: 1</div>

          <img className="mx-auto mb-6 max-w-[150px] max-h-[150px] object-cover" src="images/products/athletic-cotton-socks-6-pairs.jpg" />

          <div className="grid gap-3 text-sm font-semibold text-gray-700 sm:grid-cols-3">
            <div className="text-center">Preparing</div>
            <div className="text-center text-emerald-600">Shipped</div>
            <div className="text-center">Delivered</div>
          </div>

          <div className="mt-5 h-5 w-full overflow-hidden rounded-full border border-gray-300">
            <div className="h-full w-1/2 rounded-full bg-emerald-600" />
          </div>
        </div>
      </div>
    </>
  )
}

export default TrackingPage