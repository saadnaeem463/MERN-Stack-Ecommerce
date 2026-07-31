import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import {
  fetchCart,
  addItemToCart,
  updateProductQuantity,
  removeItemFromCart,
  fetchWishList,
  addToWishList,
  removeFromWishList,
  fetchCurrentUser,
  postLogoutSession,
} from '@/services/service'
import { API_URL } from '@/config/api'

const ShopContext = createContext(null)

export function ShopProvider({ children }) {
  const [cart, setCart] = useState(null)
  const [cartOpen, setCartOpen] = useState(false)
  const [wishlistIds, setWishlistIds] = useState([])
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)

  const isLoggedIn = Boolean(user)
  const isAdmin = user?.role === 'admin'

  const refreshCart = useCallback(async () => {
    try {
      const response = await fetchCart()
      setCart(response?.data || null)
    } catch (err) {
      console.error('Failed to refresh cart:', err)
    }
  }, [])

  const refreshWishlist = useCallback(async () => {
    try {
      const response = await fetchWishList()
      const ids = (response?.data || []).map((p) => p._id || p)
      setWishlistIds(ids)
    } catch (err) {
      console.error('Failed to refresh wishlist:', err)
    }
  }, [])

  // Single source of truth for "am I logged in" — always asks the backend
  // session (GET /api/auth/me), never localStorage. Also pulls cart/wishlist
  // for a logged-in shopper (admins don't shop, so they get neither). Any
  // caller — initial mount, right after login — gets consistent state.
  const refreshUser = useCallback(async () => {
    try {
      const response = await fetchCurrentUser()
      const currentUser = response?.user || null
      // The /api/auth/me endpoint may not include the profile image.
      // Fetch it separately from /api/profile and merge it in.
      if (currentUser) {
        try {
          const profileRes = await fetch(`${API_URL}/api/profile`, { credentials: 'include' })
          const profileData = profileRes.ok ? await profileRes.json() : null
          const profileImage = profileData?.data?.image
          if (profileImage) {
            currentUser.image = profileImage
          }
        } catch {
          // Profile fetch failed — continue without image, not critical
        }
      }
      setUser(currentUser)
      if (currentUser && currentUser.role !== 'admin') {
        await Promise.all([refreshCart(), refreshWishlist()])
      } else {
        setCart(null)
        setWishlistIds([])
      }
      return currentUser
    } catch (err) {
      console.error('Failed to refresh session user:', err)
      setUser(null)
      return null
    }
  }, [refreshCart, refreshWishlist])

  // Resolve the session once on first mount.
  useEffect(() => {
    let cancelled = false
    ;(async () => {
      await refreshUser()
      if (!cancelled) setAuthLoading(false)
    })()
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const logout = useCallback(async () => {
    try {
      await postLogoutSession()
    } catch (err) {
      console.error('Failed to log out cleanly:', err)
    } finally {
      setUser(null)
      setCart(null)
      setWishlistIds([])
      setCartOpen(false)
    }
  }, [])

  const cartProducts = cart?.cartItem?.products || []
  const cartCount = cart?.quantity || 0

  const addToCart = useCallback(
    async (productId, quantity = 1) => {
      if (!isLoggedIn) {
        const err = new Error('Authentication required')
        throw err
      }
      await addItemToCart(productId, quantity)
      await refreshCart()
    },
    [isLoggedIn, refreshCart]
  )

  const updateCartQuantity = useCallback(
    async (productId, quantity) => {
      if (quantity <= 0) {
        await removeItemFromCart(productId)
      } else {
        await updateProductQuantity(productId, quantity)
      }
      await refreshCart()
    },
    [refreshCart]
  )

  const removeCartItem = useCallback(
    async (productId) => {
      await removeItemFromCart(productId)
      await refreshCart()
    },
    [refreshCart]
  )

  const toggleWishlist = useCallback(
    async (productId) => {
      if (!isLoggedIn) {
        const err = new Error('Authentication required')
        throw err
      }
      const inWishlist = wishlistIds.includes(productId)
      try {
        if (inWishlist) {
          await removeFromWishList(productId)
        } else {
          await addToWishList(productId)
        }
      } finally {
        await refreshWishlist()
      }
    },
    [isLoggedIn, wishlistIds, refreshWishlist]
  )

  const value = useMemo(
    () => ({
      cart,
      cartProducts,
      cartCount,
      cartOpen,
      setCartOpen,
      refreshCart,
      addToCart,
      updateCartQuantity,
      removeCartItem,
      wishlistIds,
      refreshWishlist,
      toggleWishlist,
      user,
      isLoggedIn,
      isAdmin,
      authLoading,
      refreshUser,
      logout,
    }),
    [
      cart,
      cartProducts,
      cartCount,
      cartOpen,
      refreshCart,
      addToCart,
      updateCartQuantity,
      removeCartItem,
      wishlistIds,
      refreshWishlist,
      toggleWishlist,
      user,
      isLoggedIn,
      isAdmin,
      authLoading,
      refreshUser,
      logout,
    ]
  )

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>
}

export function useShop() {
  const ctx = useContext(ShopContext)
  if (!ctx) throw new Error('useShop must be used within a ShopProvider')
  return ctx
}
