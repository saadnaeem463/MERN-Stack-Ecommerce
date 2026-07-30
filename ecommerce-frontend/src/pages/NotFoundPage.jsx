import { ArrowLeft, Compass, Search, Sparkles } from 'lucide-react'
import { Link, useNavigate } from 'react-router'
import { Header } from '@/components/Header'

const NotFoundPage = () => {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-[#fffdfa]">
      <Header />
      <section className="mx-auto flex min-h-[calc(100vh-150px)] max-w-4xl flex-col items-center justify-center px-5 pb-12 text-center">
        <div className="relative flex h-40 w-40 items-center justify-center rounded-full bg-[#dde4d6] sm:h-48 sm:w-48">
          <span className="absolute inset-3 rounded-full border border-dashed border-[#8da08d]" />
          <span className="absolute -left-4 top-5 flex h-10 w-10 items-center justify-center rounded-full bg-[#d9c29e] text-[#16352c]">
            <Sparkles className="h-4 w-4" />
          </span>
          <span className="font-display text-6xl text-[#16352c] sm:text-7xl">404</span>
          <Compass className="absolute -bottom-5 -right-4 h-12 w-12 rounded-full bg-[#16352c] p-3 text-[#f8f4eb]" />
        </div>
        <p className="mt-10 text-[10px] font-bold uppercase tracking-[0.22em] text-[#b27035]">A turn down the wrong aisle</p>
        <h1 className="mt-3 font-display text-5xl leading-[0.95] text-[#16352c] sm:text-6xl">This corner of the hall is empty.</h1>
        <p className="mt-5 max-w-md text-sm leading-6 text-stone-500">
          The page you were looking for may have been moved, sold, or was never placed on the shelf.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/" className="flex items-center gap-2 rounded-full bg-[#16352c] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#24483c]">
            <ArrowLeft className="h-4 w-4" /> Return to the hall
          </Link>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="flex items-center gap-2 rounded-full border border-stone-200 bg-white px-5 py-3 text-sm font-bold text-[#16352c] transition hover:border-[#b27035] hover:bg-[#f7f3ec]"
          >
            <Search className="h-4 w-4" /> Browse fresh finds
          </button>
        </div>
      </section>
    </div>
  )
}

export default NotFoundPage
