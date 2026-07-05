import { Link, useNavigate } from 'react-router'

export const Header = ({ cart }) => {
  const navigate = useNavigate()
  const storedUser = typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('ecommerceUser') || 'null') : null
  const isUserLoggedIn = Boolean(storedUser)
  const userRole = storedUser?.role || 'user'

  const totalQuantity = cart?.quantity || 0

  const handleLogout = () => {
    localStorage.removeItem('ecommerceUser')
    navigate('/login')
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-[#084f2d] shadow-lg">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 md:px-6">
        {/* Logo */}
        <Link
          to="/"
          className="flex flex-shrink-0 items-center rounded-lg p-1 transition hover:bg-white/10"
        >
          <img
            className="hidden h-7 sm:block"
            src="images/logo-white.png"
            alt="Logo"
          />
          <img
            className="block h-7 sm:hidden"
            src="images/mobile-logo-white.png"
            alt="Logo"
          />
        </Link>

        {/* Search */}
        <div className="mx-4 flex max-w-xl flex-1">
          <input
            className="h-10 flex-1 rounded-l-lg border-0 bg-white/95 px-4 text-sm text-gray-800 placeholder-gray-400 shadow-inner outline-none transition focus:bg-white focus:ring-2 focus:ring-[#baffbe] md:text-base"
            type="text"
            placeholder="Search products..."
          />
          <button
            className="flex h-10 items-center justify-center rounded-r-lg bg-[#baffbe] px-4 transition hover:bg-[#a3f5a6] active:scale-95"
            type="button"
          >
            <svg
              className="h-5 w-5 text-[#084f2d]"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2.5}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </button>
        </div>

        {/* Nav Actions */}
        <nav className="flex flex-shrink-0 items-center gap-1">
          {isUserLoggedIn && userRole === 'user' && (
            <>
              <Link
                to="/orders"
                className="rounded-lg px-3 py-2 text-sm font-semibold text-white/90 transition hover:bg-white/10 hover:text-white"
              >
                <span className="hidden sm:inline">Orders</span>
                <span className="sm:hidden">Orders</span>
              </Link>

              <Link
                to="/checkout"
                className="relative flex flex-col items-center rounded-lg px-3 py-2 text-white/90 transition hover:bg-white/10 hover:text-white"
              >
                <div className="relative">
                  <svg
                    className="h-6 w-6 md:h-7 md:w-7"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.8}
                      d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
                    />
                  </svg>
                  <span className="absolute -right-2.5 -top-2 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-[#ff6b6b] px-1 text-[11px] font-bold text-white shadow-md ring-2 ring-[#084f2d]">
                    {totalQuantity}
                  </span>
                </div>
                <span className="mt-0.5 text-[10px] font-bold leading-none">
                  {totalQuantity} {totalQuantity === 1 ? 'item' : 'items'}
                </span>
              </Link>
            </>
          )}

          {!isUserLoggedIn && (
            <>
              <Link
                to="/signup"
                className="rounded-lg px-3 py-2 text-sm font-semibold text-white/90 transition hover:bg-white/10 hover:text-white"
              >
                Signup
              </Link>
              <Link
                to="/login"
                className="rounded-lg bg-white/15 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/25"
              >
                Login
              </Link>
            </>
          )}

          {isUserLoggedIn && (
            <>
              {userRole === 'admin' && (
                <Link
                  to="/add-product"
                  className="rounded-lg px-3 py-2 text-sm font-semibold text-white/90 transition hover:bg-white/10 hover:text-white"
                >
                  Add Product
                </Link>
              )}
              <button
                onClick={handleLogout}
                className="rounded-lg px-3 py-2 text-sm font-semibold text-white/90 transition hover:bg-white/10 hover:text-white"
                type="button"
              >
                Logout
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}