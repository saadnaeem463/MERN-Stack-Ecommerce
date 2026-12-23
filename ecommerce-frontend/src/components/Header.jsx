import { Link, useNavigate, useLocation, useSearchParams } from 'react-router'
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { socket } from '@/lib/socket'
import { NotificationBell } from './NotificationBell'
import { Sidebar } from './Sidebar'
import { useDebounce } from '@/hooks/useDebounce'
import { searchProducts } from '@/services/service'
import { getImageUrl } from '@/lib/getImageUrl'
import { useShop } from '@/context/ShopContext'
import { CircleUserRound, Menu, MessageCircle, Moon, PlusCircle, ReceiptText, Search, ShieldCheck, ShoppingBag, Sun } from 'lucide-react'

export const Header = () => {

  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const { user, isLoggedIn, isAdmin, cartCount, setCartOpen, logout } = useShop()

  // Controlled search input — starts from whatever `q` is already in the
  // URL so it stays in sync if you land here with a search active.
  const [searchTerm, setSearchTerm] = useState(() => searchParams.get('q') || '')
  const debouncedSearchTerm = useDebounce(searchTerm, 400)
  const [suggestions, setSuggestions] = useState([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [activeSuggestionIndex, setActiveSuggestionIndex] = useState(0)
  const searchBoxRef = useRef(null)
  const hadSearch = useRef(false)

  useEffect(() => {
    const trimmed = debouncedSearchTerm.trim()
    if (trimmed === '') {
      if (hadSearch.current) {
        navigate('/')
        hadSearch.current = false
      }
      return
    }
    hadSearch.current = true
    navigate(`/?q=${encodeURIComponent(trimmed)}`)
  }, [debouncedSearchTerm, navigate])

  // Small, separate fetch for the dropdown — same debounced value, same
  // /api/products/search endpoint, just a tighter limit than the full
  // results grid on the home page uses.
  useEffect(() => {
    const trimmed = debouncedSearchTerm.trim()
    if (!trimmed) return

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

  function handleSearchKeyDown(event) {
    if (event.key === 'Escape') {
      setShowSuggestions(false)
      return
    }

    if (!showSuggestions || suggestions.length === 0) {
      if (event.key === 'Enter') handleSearchSubmit()
      return
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActiveSuggestionIndex((index) => (index + 1) % suggestions.length)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveSuggestionIndex((index) => (index - 1 + suggestions.length) % suggestions.length)
    } else if (event.key === 'Enter') {
      event.preventDefault()
      handleSuggestionClick(suggestions[activeSuggestionIndex] || suggestions[0])
    }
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
  const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains('dark'))
  const menuTriggerRef = useRef(null)
  const sidebarDialogRef = useRef(null)

  useEffect(() => {
    if (!sidebarOpen) return

    const dialog = sidebarDialogRef.current
    const trigger = menuTriggerRef.current
    const getFocusableElements = () => Array.from(
      dialog?.querySelectorAll('a[href], button:not([disabled]):not([tabindex="-1"]), input:not([disabled])') || []
    )
    getFocusableElements()[0]?.focus()

    function handleDialogKeyDown(event) {
      if (event.key === 'Escape') {
        setSidebarOpen(false)
        return
      }

      if (event.key !== 'Tab') return

      const focusableElements = getFocusableElements()
      const first = focusableElements[0]
      const last = focusableElements[focusableElements.length - 1]
      if (!first || !last) return

      if (!dialog.contains(document.activeElement)) {
        event.preventDefault()
        ;(event.shiftKey ? last : first).focus()
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleDialogKeyDown)
    return () => {
      document.removeEventListener('keydown', handleDialogKeyDown)
      trigger?.focus()
    }
  }, [sidebarOpen])

  useEffect(() => {
    if (!isLoggedIn) return

    if (!socket.connected) socket.connect()

    function onReceive(payload) {
      const meId = user?._id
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
  }, [isLoggedIn, location.pathname, user])

  function clearUnread() {
    setUnreadCount(0)
    try {
      localStorage.removeItem('unreadMessages')
    } catch {
      // Safe to ignore — storage just won't be cleared this time.
    }
  }

  async function handleLogout() {
    await logout()
    navigate('/login')
  }

  function toggleTheme() {
    setIsDark((current) => {
      const next = !current
      document.documentElement.classList.toggle('dark', next)
      try {
        localStorage.setItem('market-hall-theme', next ? 'dark' : 'light')
      } catch {
        // The current page still changes theme when storage is disabled.
      }
      return next
    })
  }

  const initials = user
    ? `${(user.firstName || '')[0] || ''}${(user.lastName || '')[0] || ''}`.toUpperCase()
    : ''
  const suggestionList = (listId) => showSuggestions && suggestions.length > 0 && (
    <div id={listId} role="listbox" className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-[0_14px_40px_rgba(71,57,35,0.1)]">
      {suggestions.map((product, index) => (
        <button
          key={product._id}
          id={`${listId}-option-${product._id}`}
          role="option"
          tabIndex={-1}
          aria-selected={index === activeSuggestionIndex}
          type="button"
          onClick={() => handleSuggestionClick(product)}
          className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-stone-800 transition hover:bg-[#f7f3ec] aria-selected:bg-[#f7f3ec]"
        >
          <img
            src={getImageUrl(product.image || product.images?.[0]) || '/images/products/placeholder.svg'}
            alt=""
            className="h-9 w-9 shrink-0 rounded-lg object-cover"
          />
          <span className="flex-1 truncate font-medium">{product.name}</span>
          <span className="shrink-0 rounded-full bg-[#f7f3ec] px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.1em] text-[#8f552c]">
            {product.category}
          </span>
        </button>
      ))}
    </div>
  )

  return (
    <>
    <header className="market-header sticky top-0 z-30 border-b">
      <div className="flex h-[70px] items-center gap-3 px-4 sm:gap-4 sm:px-6 lg:px-9">
        <button
          ref={menuTriggerRef}
          onClick={() => setSidebarOpen(true)}
          aria-label="Open navigation"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#16352c] transition hover:bg-stone-100 lg:hidden"
          type="button"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Mobile-only profile avatar */}
        {isLoggedIn ? (
          <Link
            to="/profile"
            aria-label="Open your profile"
            className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#d9c29e] text-[10px] font-bold text-[#16352c] transition hover:bg-[#ead8b9] sm:hidden"
          >
            {user?.image ? (
              <img src={getImageUrl(user.image)} alt="" className="h-full w-full object-cover" />
            ) : (
              initials || <CircleUserRound className="h-5 w-5" />
            )}
          </Link>
        ) : (
          <span className="h-9 w-9 shrink-0 sm:hidden" />
        )}

        <Link to="/" className="whitespace-nowrap font-display text-xl tracking-tight text-[#16352c] sm:text-3xl">
          Market Hall<span className="text-[#b27035]">.</span>
        </Link>

        <div className="relative ml-auto hidden max-w-md flex-1 md:block" ref={searchBoxRef}>
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            type="search"
            role="combobox"
            aria-label="Search products"
            aria-autocomplete="list"
            aria-haspopup="listbox"
            aria-expanded={showSuggestions && suggestions.length > 0}
            aria-controls={showSuggestions && suggestions.length > 0 ? 'market-search-suggestions' : undefined}
            aria-activedescendant={showSuggestions && suggestions[activeSuggestionIndex] ? `market-search-suggestions-option-${suggestions[activeSuggestionIndex]._id}` : undefined}
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value)
              setShowSuggestions(true)
              setActiveSuggestionIndex(0)
              if (!e.target.value.trim()) setSuggestions([])
            }}
            onFocus={() => {
              if (searchTerm.trim()) setShowSuggestions(true)
            }}
            onKeyDown={handleSearchKeyDown}
            placeholder="Search the hall"
            className="w-full rounded-full border border-stone-200 bg-[#f7f3ec] py-2.5 pl-11 pr-4 text-sm text-stone-800 outline-none transition placeholder:text-stone-400 focus:border-[#b27035] focus:bg-white focus:ring-2 focus:ring-[#e7cba9]"
          />

          {suggestionList('market-search-suggestions')}
        </div>

        {isLoggedIn && !isAdmin && (
          <Link
            to="/add-product"
            className="hidden items-center gap-2 rounded-full bg-[#d9c29e] px-4 py-2 text-sm font-bold text-[#16352c] transition hover:bg-[#ead8b9] lg:flex"
          >
            <PlusCircle className="h-4 w-4" /> Sell a piece
          </Link>
        )}

        {isLoggedIn && !isAdmin && (
          <Link
            to="/orders"
            className="hidden items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-[#16352c] transition hover:bg-[#f7f3ec] lg:flex"
          >
            <ReceiptText className="h-4 w-4" /> Orders
          </Link>
        )}

        {isLoggedIn && isAdmin && (
          <Link
            to="/users-admin"
            aria-label="Open admin workspace"
            className="hidden items-center gap-2 rounded-full px-2.5 py-2 text-sm font-semibold text-[#16352c] transition hover:bg-[#f7f3ec] md:flex xl:px-3"
          >
            <ShieldCheck className="h-4 w-4 text-[#b27035]" />
            <span className="hidden xl:inline">Admin</span>
          </Link>
        )}

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
          aria-pressed={isDark}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#16352c] transition hover:bg-[#f7f3ec] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b27035]"
        >
          {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        {isLoggedIn && <NotificationBell />}

        {isLoggedIn && (
          <Link
            to="/conversations"
            onClick={clearUnread}
            aria-label="Open conversations"
            className="relative rounded-full p-2.5 text-[#16352c] transition hover:bg-[#f7f3ec]"
          >
            <MessageCircle className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#b27035] ring-2 ring-[#fffdfa]" />
            )}
          </Link>
        )}

        {isLoggedIn && !isAdmin && (
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label={`Open shopping bag, ${cartCount} items`}
            className="relative flex items-center gap-2 rounded-full border border-stone-200 px-3 py-2 text-sm font-semibold text-[#16352c] transition hover:border-[#b27035] hover:bg-[#f7f3ec]"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Bag</span>
            {cartCount > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#b27035] px-1 text-[10px] font-bold text-white">
                {cartCount}
              </span>
            )}
          </button>
        )}

        {!isLoggedIn && (
          <>
            <Link to="/signup" className="hidden rounded-full px-3 py-2 text-sm font-semibold text-[#16352c] transition hover:bg-[#f7f3ec] sm:inline-flex">
              Signup
            </Link>
            <Link to="/login" className="rounded-full bg-[#16352c] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#24483c]">
              Login
            </Link>
          </>
        )}

        {isLoggedIn && (
          <Link
            to="/profile"
            aria-label={`Open profile for ${user?.firstName || ''}`}
            className="hidden h-10 w-10 items-center justify-center overflow-hidden rounded-full border border-transparent bg-[#d9c29e] text-xs font-bold text-[#16352c] transition hover:border-[#b27035] hover:bg-[#ead8b9] sm:flex"
          >
            {user?.image ? (
              <img src={getImageUrl(user.image)} alt="" className="h-full w-full object-cover" />
            ) : (
              initials || <CircleUserRound className="h-5 w-5" />
            )}
          </Link>
        )}

        {isLoggedIn && (
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-full px-3 py-2 text-sm font-semibold text-[#16352c] transition hover:bg-[#f7f3ec]"
          >
            Logout
          </button>
        )}
      </div>

      {/* Mobile search */}
      <div className="border-t border-stone-100 px-4 py-2 md:hidden">
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            type="search"
            role="combobox"
            aria-label="Search products"
            aria-autocomplete="list"
            aria-haspopup="listbox"
            aria-expanded={showSuggestions && suggestions.length > 0}
            aria-controls={showSuggestions && suggestions.length > 0 ? 'mobile-market-search-suggestions' : undefined}
            aria-activedescendant={showSuggestions && suggestions[activeSuggestionIndex] ? `mobile-market-search-suggestions-option-${suggestions[activeSuggestionIndex]._id}` : undefined}
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value)
              setShowSuggestions(true)
              setActiveSuggestionIndex(0)
              if (!e.target.value.trim()) setSuggestions([])
            }}
            onFocus={() => {
              if (searchTerm.trim()) setShowSuggestions(true)
            }}
            onKeyDown={handleSearchKeyDown}
            placeholder="Search the hall"
            className="w-full rounded-full border border-stone-200 bg-[#f7f3ec] py-2.5 pl-11 pr-4 text-sm text-stone-800 outline-none focus:border-[#b27035]"
          />
          {suggestionList('mobile-market-search-suggestions')}
        </div>
      </div>

    </header>
    <AnimatePresence>
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <motion.button
            type="button"
            tabIndex={-1}
            aria-label="Close navigation"
            className="absolute inset-0 z-0 bg-black/40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setSidebarOpen(false)}
          />
          <motion.div
            ref={sidebarDialogRef}
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            className="relative z-10 h-full w-64"
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
          >
            <Sidebar mobile onNavigate={() => setSidebarOpen(false)} />
          </motion.div>
        </div>
      )}
    </AnimatePresence>
    </>
  )
}