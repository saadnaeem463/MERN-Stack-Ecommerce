import { Link, useNavigate, useLocation, useSearchParams } from 'react-router'
import { useEffect, useRef, useState } from 'react'
import { socket } from '@/lib/socket'
import { AppSidebar } from './app-sidebar'
import { NotificationBell } from './NotificationBell'
import { useDebounce } from '@/hooks/useDebounce'
import { searchProducts } from '@/services/service'

export const Header = ({ cart }) => {
  
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const storedUser = typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('ecommerceUser') || 'null') : null
  const isUserLoggedIn = Boolean(storedUser)
  const userRole = storedUser?.role || 'user'

  // Controlled search input — starts from whatever `q` is already in the
  // URL so it stays in sync if you land here with a search active.
  const [searchTerm, setSearchTerm] = useState(() => searchParams.get('q') || '')
  const debouncedSearchTerm = useDebounce(searchTerm, 400)
  const [suggestions, setSuggestions] = useState([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const searchBoxRef = useRef(null)

  useEffect(() => {
    const trimmed = debouncedSearchTerm.trim()
    // Skip firing on mount when there's nothing typed, and don't fight
    // the user while they're on a totally unrelated page with an empty box.
    if (trimmed === '') return
    navigate(`/?q=${encodeURIComponent(trimmed)}`)
  }, [debouncedSearchTerm])

  // Small, separate fetch for the dropdown — same debounced value, same
  // /api/products/search endpoint, just a tighter limit than the full
  // results grid on the home page uses.
  useEffect(() => {
    const trimmed = debouncedSearchTerm.trim()
    if (!trimmed) {
      setSuggestions([])
      return
    }

    let cancelled = false
    searchProducts(trimmed, 6)
      .then((data) => {
        if (!cancelled) setSuggestions(data?.data || [])
      })
      .catch((err) => {
        console.error('Failed to fetch search suggestions', err)
        if (!cancelled) setSuggestions([])
      })

    return () => {
      cancelled = true
    }
  }, [debouncedSearchTerm])

  // Close the dropdown on outside click.
  useEffect(() => {
    function handleClickOutside(e) {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target)) {
        setShowSuggestions(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  function handleSearchSubmit() {
    const trimmed = searchTerm.trim()
    if (!trimmed) return
    setShowSuggestions(false)
    navigate(`/?q=${encodeURIComponent(trimmed)}`)
  }

  function handleSuggestionClick(product) {
    setShowSuggestions(false)
    setSearchTerm(product.name)
    navigate(`/product/${product._id}`)
  }

  const [unreadCount, setUnreadCount] = useState(() => {
    try {
      return Number(localStorage.getItem('unreadMessages') || 0)
    } catch {
      return 0
    }
  })

  const [sidebarOpen, setSidebarOpen] = useState(false)

  const totalQuantity = cart?.quantity || 0

  const handleLogout = () => {
    localStorage.removeItem('ecommerceUser')
    navigate('/login')
  }

  useEffect(() => {
    if (!isUserLoggedIn) return

    // Ensure socket is connected for this logged-in user
    if (!socket.connected) socket.connect()

    // When a new message arrives, increment unread unless
    // the user is currently on the conversations page.
    function onReceive(payload) {
      // Ignore messages sent by the current user
      const meId = storedUser?.user?._id || storedUser?._id
      if (payload?.sender?._id === meId) return
      if (location.pathname.startsWith('/conversations')) return
      setUnreadCount((n) => {
        const next = n + 1
        localStorage.setItem('unreadMessages', String(next))
        return next
      })
    }

    socket.on('receive_message', onReceive)

    return () => {
      socket.off('receive_message', onReceive)
    }
  }, [isUserLoggedIn, location.pathname])

  function clearUnread() {
    setUnreadCount(0)
    try { localStorage.removeItem('unreadMessages') } catch {}
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-[#084f2d] shadow-lg">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 md:px-6">
        {/* Sidebar toggle (top-left) */}
        <button
          onClick={() => setSidebarOpen(true)}
          aria-label="Open sidebar"
          className="mr-2 flex h-9 w-9 items-center justify-center rounded-md bg-white/10 text-white/95 transition hover:bg-white/20"
          type="button"
        >
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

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
        <div className="relative mx-4 flex max-w-xl flex-1" ref={searchBoxRef}>
          <div className="flex w-full">
            <input
              className="h-10 flex-1 rounded-l-lg border-0 bg-white/95 px-4 text-sm text-gray-800 placeholder-gray-400 shadow-inner outline-none transition focus:bg-white focus:ring-2 focus:ring-[#baffbe] md:text-base"
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value)
                setShowSuggestions(true)
              }}
              onFocus={() => {
                if (searchTerm.trim()) setShowSuggestions(true)
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSearchSubmit()
                if (e.key === 'Escape') setShowSuggestions(false)
              }}
            />
            <button
              className="flex h-10 items-center justify-center rounded-r-lg bg-[#baffbe] px-4 transition hover:bg-[#a3f5a6] active:scale-95"
              type="button"
              onClick={handleSearchSubmit}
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

          {showSuggestions && suggestions.length > 0 && (
            <div className="absolute left-0 right-0 top-full z-30 mt-1 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-lg">
              {suggestions.map((product) => (
                <button
                  key={product._id}
                  type="button"
                  onClick={() => handleSuggestionClick(product)}
                  className="flex w-full items-center gap-3 px-3 py-2 text-left text-sm text-gray-800 hover:bg-gray-50"
                >
                  <img
                    src={product.image || product.images?.[0] || 'images/products/placeholder.png'}
                    alt={product.name}
                    className="h-8 w-8 flex-shrink-0 rounded object-cover"
                  />
                  <span className="flex-1 truncate">{product.name}</span>
                  <span className="flex-shrink-0 text-xs text-gray-400">{product.category}</span>
                </button>
              ))}
            </div>
          )}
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
      
                <Link
                  to="/add-product"
                  className="rounded-lg px-3 py-2 text-sm font-semibold text-white/90 transition hover:bg-white/10 hover:text-white"
                >
                  Add Product
                </Link>
            
              <button
                onClick={handleLogout}
                className="rounded-lg px-3 py-2 text-sm font-semibold text-white/90 transition hover:bg-white/10 hover:text-white"
                type="button"
              >
                Logout
              </button>
            </>
          )}
          {isUserLoggedIn && (
            <NotificationBell />
          )}
          {isUserLoggedIn && (
            <Link
              to="/conversations"
              onClick={clearUnread}
              className="relative rounded-lg px-3 py-2 text-sm font-semibold text-white/90 transition hover:bg-white/10 hover:text-white"
            >
              <svg className="h-6 w-6 md:h-7 md:w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
              </svg>
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-3 w-3 items-center justify-center">
                  <span className="block h-3 w-3 rounded-full bg-red-500 ring-2 ring-[#084f2d]" />
                </span>
              )}
            </Link>
          )}
        </nav>
      </div>

      {/* Sidebar panel + backdrop */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 flex">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative h-full w-64 bg-sidebar">
            <AppSidebar />
          </div>
        </div>
      )}
    </header>
  )
}