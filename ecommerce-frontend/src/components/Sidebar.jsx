import { Link, useLocation, useNavigate } from 'react-router'
import { getImageUrl } from '@/lib/getImageUrl'
import {
  Sparkles,
  ShoppingBasket,
  Shirt,
  Sofa,
  Dumbbell,
  Heart,
  PackageCheck,
  ReceiptText,
  LogOut,
  Users,
  ClipboardList,
  ShieldAlert,
  X,
} from 'lucide-react'
import { useShop } from '@/context/ShopContext'

const browseItems = [
  { label: 'All things', to: '/', icon: Sparkles },
  { label: 'Electronics', to: '/category/Electronics', icon: ShoppingBasket },
  { label: 'Clothings', to: '/category/Clothings', icon: Shirt },
  { label: 'Furniture', to: '/category/Furniture', icon: Sofa },
  { label: 'Sports', to: '/category/Sports', icon: Dumbbell },
  { label: 'Kitchen', to: '/category/Kitchen', icon: ShoppingBasket },
]

const adminItems = [
  { label: 'Users', to: '/users-admin', icon: Users },
  { label: 'Orders', to: '/orders', icon: ClipboardList },
  { label: 'Reports', to: '/admin/reports', icon: ShieldAlert },
]

// `mobile` renders the same nav content for the hamburger drawer instead of
// the sticky desktop rail. `onNavigate` lets the drawer close itself after
// a link is tapped.
export function Sidebar({ mobile = false, onNavigate }) {
  const location = useLocation()
  const navigate = useNavigate()
  const { wishlistIds, isLoggedIn, isAdmin, user, logout } = useShop()
  const initials = user ? `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase() : ''

  const accountItems = [
    { label: 'Saved pieces', to: '/wishlist', icon: Heart, count: wishlistIds.length },
    { label: 'Products sold', to: '/selling-products', icon: PackageCheck },
    { label: 'Purchases', to: '/orders', icon: ReceiptText },
  ]

  function go(to) {
    navigate(to)
    onNavigate?.()
  }

  async function handleLogout() {
    await logout()
    onNavigate?.()
    navigate('/login')
  }

  const asideClassName = mobile
    ? 'market-sidebar flex h-full w-full flex-col overflow-y-auto px-4 py-7 text-[#e8eee4]'
    : 'market-sidebar sticky top-[70px] hidden h-[calc(100vh-70px)] w-[248px] shrink-0 flex-col px-4 py-7 text-[#e8eee4] lg:flex'

  return (
    <aside className={asideClassName}>
      {mobile && (
        <div className="mb-5 flex items-center justify-between border-b border-white/10 pb-4">
          <span className="text-sm font-semibold">Market Hall</span>
          <button
            type="button"
            onClick={onNavigate}
            aria-label="Close navigation"
            className="grid h-10 w-10 place-items-center rounded-lg text-[#e8eee4] transition hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#d3f26c]"
          >
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
        </div>
      )}
      {isAdmin ? (
        <div>
          <p className="px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#d9c29e]">Admin workspace</p>
          <nav className="market-sidebar__nav mt-3 space-y-1" aria-label="Admin management">
            {adminItems.map((item) => (
              <NavButton
                key={item.to}
                active={location.pathname === item.to}
                icon={item.icon}
                label={item.label}
                onClick={() => go(item.to)}
              />
            ))}
          </nav>
          <div className="mt-7 rounded-2xl border border-white/10 bg-white/5 p-4">
            <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#d9c29e]">Moderation note</p>
            <p className="mt-2 text-xs leading-5 text-[#c5d3c7]">Remove only listings or accounts that breach marketplace standards.</p>
          </div>
        </div>
      ) : (
        <>
          <div>
            <p className="px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#9eb3a6]">Browse the hall</p>
            <nav className="market-sidebar__nav mt-3 space-y-1" aria-label="Browse products">
              {browseItems.map((item) => (
                <NavButton
                  key={item.to}
                  active={location.pathname === item.to}
                  icon={item.icon}
                  label={item.label}
                  onClick={() => go(item.to)}
                />
              ))}
            </nav>
          </div>

          {isLoggedIn && (
            <div className="mt-8">
              <p className="px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#9eb3a6]">Your market</p>
              <nav className="market-sidebar__nav mt-3 space-y-1" aria-label="Your account">
                {accountItems.map((item) => (
                  <NavButton
                    key={item.to}
                    active={location.pathname === item.to}
                    icon={item.icon}
                    label={item.label}
                    count={item.count}
                    onClick={() => go(item.to)}
                  />
                ))}
              </nav>
            </div>
          )}
        </>
      )}

      {isLoggedIn && (
        <div className="market-sidebar__account mt-auto border-t border-white/10 pt-5">
          <Link to="/profile" onClick={onNavigate} className="flex w-full items-center gap-3 rounded-xl p-2 text-left transition hover:bg-white/10">
            <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-[#d9c29e] text-xs font-bold text-[#16352c]">
              {user?.image ? (
                <img src={getImageUrl(user.image)} alt="" className="h-full w-full object-cover" />
              ) : (
                isAdmin ? 'AD' : initials || 'U'
              )}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold">
                {isAdmin ? 'Market Hall Admin' : `${user?.firstName || ''} ${user?.lastName || ''}`}
              </span>
              <span className="block truncate text-xs text-[#9eb3a6]">{user?.email}</span>
            </span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-[#d9e1d8] transition hover:bg-white/10"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      )}
    </aside>
  )
}

function NavButton({ active, icon: Icon, label, count, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        'market-sidebar__link flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ' +
        (active ? 'is-active font-semibold' : '')
      }
    >
      <Icon className="h-4 w-4" />
      <span className="flex-1 text-left">{label}</span>
      {count !== undefined && count > 0 && (
        <span className={active ? 'text-xs text-[#b27035]' : 'text-xs text-[#9eb3a6]'}>{count}</span>
      )}
    </button>
  )
}
