"use client"

import { useCallback, useEffect, useState } from "react"
import { useNavigate, useParams, Link } from "react-router"
import {
  Star,
  Minus,
  Plus,
  Heart,
  AlertCircle,
  Truck,
  ShieldCheck,
  MessageCircle,
  Flag,
  Pencil,
} from "lucide-react"
import { Header } from "../../components/Header"
import {
  getReview,
  postReview,
  postReport,
  startConversation,
  deleteProduct,
} from "@/services/service"
import { useShop } from "@/context/ShopContext"
import { API_URL } from "@/config/api"
import { getResponsiveImageUrl } from "@/lib/getImageUrl"
import ChatWindow from "@/components/ChatWindow"
import { ConfirmDialog } from "@/components/ConfirmDialog"
import { Trash2 } from "lucide-react"

const REPORT_REASONS = [
  "Counterfeit or fake item",
  "Misleading description or images",
  "Prohibited or illegal item",
  "Offensive or inappropriate content",
  "Other",
]

function timeAgo(dateInput) {
  if (!dateInput) return ""
  const date = new Date(dateInput)
  if (isNaN(date.getTime())) return dateInput // e.g. "Just now" from optimistic update

  const seconds = Math.floor((Date.now() - date.getTime()) / 1000)
  if (seconds < 60) return "Just now"

  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes} minute${minutes !== 1 ? "s" : ""} ago`

  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} hour${hours !== 1 ? "s" : ""} ago`

  const days = Math.floor(hours / 24)
  if (days < 7) return `${days} day${days !== 1 ? "s" : ""} ago`

  const weeks = Math.floor(days / 7)
  if (weeks < 4) return `${weeks} week${weeks !== 1 ? "s" : ""} ago`

  const months = Math.floor(days / 30)
  if (months < 12) return `${months} month${months !== 1 ? "s" : ""} ago`

  const years = Math.floor(days / 365)
  return `${years} year${years !== 1 ? "s" : ""} ago`
}

export default function ProductPage() {
  const navigate=useNavigate()
  const { id } = useParams()
  const [product, setProduct] = useState(null)
  const [qty, setQty] = useState(1)
  const [loading, setLoading] = useState(true)
  const { addToCart, wishlistIds, toggleWishlist, user, isLoggedIn, isAdmin } = useShop()
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState("")
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [selectedImage, setSelectedImage] = useState(0)
  const [showReviewForm, setShowReviewForm] = useState(false)
  const [reviewText, setReviewText] = useState("")
  const [reviewStars, setReviewStars] = useState(5)
  const [reviews, setReviews] = useState([])
  const [userReview, setUserReview] = useState(null)
  const [hasUserReviewed, setHasUserReviewed] = useState(false)
  const [reviewError, setReviewError] = useState('')
  const [ratingSummary, setRatingSummary] = useState({
    average: 0,
    total: 0,
    breakdown: [5, 4, 3, 2, 1].map((stars) => ({ stars, count: 0, pct: 0 })),
  })

  // --- report product state ---
  const [showReportForm, setShowReportForm] = useState(false)
  const [reportReason, setReportReason] = useState("")
  const [reportDetails, setReportDetails] = useState("")
  const [reportError, setReportError] = useState("")
  const [reportSubmitting, setReportSubmitting] = useState(false)
  const [reportSubmitted, setReportSubmitted] = useState(false)

  // --- chat module state ---
  const currentUser = user
  const [conversationId, setConversationId] = useState(null)
  const [chatError, setChatError] = useState("")


  const getProdReviews = useCallback(async () => {
    const response = await getReview(id)
    setUserReview(response?.userReview ?? null)
    setHasUserReviewed(Boolean(response?.hasUserReviewed))
    setReviews(Array.isArray(response?.data) ? response.data : [])
    if (response?.summary) {
      setRatingSummary(response.summary)
    }
  }, [id])

  useEffect(() => {
    async function fetchProduct() {
      try {
        const res = await fetch(`${API_URL}/api/products/${id}`)
        const data = await res.json()
        setProduct(data.data)
      } catch (err) {
        console.error("Failed to load product", err)
      } finally {
        setLoading(false)
      }
    }

    if (id) {
      void fetchProduct()
      void getProdReviews()
    }
  }, [id, getProdReviews])

  // Reset the report form whenever the user navigates to a different product.
  useEffect(() => {
    setShowReportForm(false)
    setReportReason("")
    setReportDetails("")
    setReportError("")
    setReportSubmitting(false)
    setReportSubmitted(false)
  }, [id])

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fffdfa]">
        <Header />
        <div className="mx-auto max-w-6xl px-6 pt-[110px] pb-16 text-center text-stone-400">Loading piece...</div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-[#fffdfa]">
        <Header />
        <p className="pt-[110px] text-center text-stone-500">Product not found.</p>
      </div>
    )
  }

  const images = product.images.length > 0 ? product.images : product.image ? [product.image] : []

  const deliveryDate = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
  })

  // Real breakdown now comes from ratingSummary, populated via getProdReviews()

  async function handleAddToCart() {
    if (!isLoggedIn) {
      navigate("/login")
      return
    }
    try {
      await addToCart(product?._id, qty)
      setQty(1)
    } catch (error) {
      console.error("Failed to add item to cart", error)
      if (error?.message?.includes("Authentication required")) {
        navigate("/login")
      }
    }
  }

  async function handleToggleWishlist() {
    if (!isLoggedIn) {
      navigate("/login")
      return
    }
    await toggleWishlist(product?._id)
  }

  async function handleDeleteProduct() {
    setShowDeleteConfirm(true)
  }

  async function confirmDeleteProduct() {
    try {
      setDeleting(true)
      setDeleteError("")
      await deleteProduct(product._id)
      navigate("/")
    } catch (error) {
      console.error("Failed to delete product", error)
      setDeleteError(error?.message || "Failed to delete product")
    } finally {
      setDeleting(false)
      setShowDeleteConfirm(false)
    }
  }

  async function handleSubmitReview() {
    if (!reviewText.trim()) return

    if (hasUserReviewed) {
      // Prevent the user from submitting a second review.
      setReviewError('You have already reviewed this product.')
      return
    }

    const productReview = {
      review: reviewText,
      stars: reviewStars
    }

    try {
      await postReview(productReview, product._id)
      await getProdReviews() // refresh list, average, and bars with real server data
      setReviewText("")
      setReviewStars(5)
      setShowReviewForm(false)
      setReviewError('')
    } catch (error) {
      console.error("Failed to submit review", error)
      const msg = error?.message || "Failed to submit review"
      setReviewError(msg)
      if (msg.includes('already reviewed')) {
        setHasUserReviewed(true)
      }
    }
  }

  async function handleSubmitReport() {
    if (!reportReason) {
      setReportError("Please select a reason.")
      return
    }

    try {
      setReportSubmitting(true)
      setReportError("")
      const report={
        reason : reportReason,
        details:reportDetails
      }
      await postReport(product._id,currentUser._id,report)
      setReportSubmitted(true)
      setShowReportForm(false)
      setReportReason("")
      setReportDetails("")
    } catch (error) {
      console.error("Failed to submit report", error)
      setReportError(error?.message || "Failed to submit report")
    } finally {
      setReportSubmitting(false)
    }
  }

  async function handleEdit(){
    navigate(`/edit/${product._id}`)
  }

  async function handleMessageSeller() {
    if (!currentUser) {
      setChatError("Please log in to message the seller.")
      return
    }
    try {
      const data = await startConversation(product._id)
      setConversationId(data.conversation._id)
      setChatError("")
    } catch (error) {
      console.error("Failed to start conversation", error)
      setChatError(error?.message || "Failed to start conversation")
    }
  }

  return (
    <div className="min-h-screen bg-[#fffdfa]">
      <Header />

      <div className="mx-auto max-w-6xl px-4 pt-[110px] pb-16 sm:px-6 lg:px-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <nav className="flex items-center gap-2 text-xs text-stone-400">
            <Link to="/" className="hover:text-[#16352c]">Home</Link>
            <span>/</span>
            <Link to={`/category/${product.category}`} className="hover:text-[#16352c]">{product.category}</Link>
            <span>/</span>
            <span className="text-stone-600">{product.name}</span>
          </nav>

          {currentUser && (
            <button
              type="button"
              onClick={() => {
                setReportSubmitted(false)
                setShowReportForm((v) => !v)
              }}
              className="flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold text-stone-500 transition hover:bg-rose-50 hover:text-rose-600"
            >
              <Flag size={14} />
              Report
            </button>
          )}
        </div>

        {showReportForm && (
          <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50/60 p-5">
            <p className="mb-3 text-sm font-semibold text-stone-800">Report this product</p>

            <div className="flex flex-wrap gap-2">
              {REPORT_REASONS.map((reason) => (
                <button
                  key={reason}
                  type="button"
                  onClick={() => setReportReason(reason)}
                  className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                    reportReason === reason
                      ? "border-rose-600 bg-rose-600 text-white"
                      : "border-stone-300 text-stone-500 hover:border-rose-400"
                  }`}
                >
                  {reason}
                </button>
              ))}
            </div>

            <textarea
              className="market-input mt-3 min-h-20 resize-y"
              placeholder="Add any extra details that would help admins review this (optional)"
              value={reportDetails}
              onChange={(e) => setReportDetails(e.target.value)}
            />

            {reportError && (
              <p className="mt-3 text-sm text-rose-600">{reportError}</p>
            )}

            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={handleSubmitReport}
                disabled={reportSubmitting}
                className="rounded-full bg-rose-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-rose-700 disabled:opacity-60"
              >
                {reportSubmitting ? "Submitting..." : "Submit report"}
              </button>
              <button type="button" onClick={() => setShowReportForm(false)} className="rounded-full px-4 py-2 text-sm font-semibold text-stone-500 hover:bg-stone-100">
                Cancel
              </button>
            </div>
          </div>
        )}

        {reportSubmitted && !showReportForm && (
          <div className="mb-6 rounded-2xl border border-[#cddbc7] bg-[#f2f7ee] px-4 py-3 text-sm text-[#315443]">
            Thanks — your report has been sent to our team for review.
          </div>
        )}

        <div className="grid gap-9 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
          <div>
            <div className="relative aspect-square overflow-hidden rounded-[2rem] bg-[#eee8dd]">
              {images.length > 0 ? (
                <img
                  src={getResponsiveImageUrl(images[selectedImage], 960)}
                  srcSet={[480, 640, 960, 1280].map((width) => `${getResponsiveImageUrl(images[selectedImage], width)} ${width}w`).join(", ")}
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  alt={`${product.name} — image ${selectedImage + 1}`}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-stone-400">No image available</div>
              )}
              <span className="absolute left-5 top-5 rounded-full bg-[#fffdfa]/90 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#663f22] backdrop-blur">
                {product.category}
              </span>
            </div>
            {images.length > 1 && (
              <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-1 snap-x snap-mandatory">
                {images.map((src, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedImage(i)}
                    className={`h-16 w-16 shrink-0 snap-start overflow-hidden rounded-xl border-2 ${selectedImage === i ? "border-[#16352c]" : "border-transparent"}`}
                  >
                    <img src={getResponsiveImageUrl(src, 320)} alt={`${product.name} thumbnail ${i + 1}`} className="h-full w-full object-cover" loading="lazy" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="pt-2 lg:pt-4">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#b27035]">Found in {product.category}</p>
            <h1 className="mt-3 font-display text-3xl leading-[0.95] text-[#16352c] sm:text-5xl">{product.name}</h1>

            <a
              href="#reviews"
              className="mt-5 flex w-fit items-center gap-2 text-sm text-stone-500 hover:underline"
            >
              <div className="flex items-center gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    size={15}
                    className={i < Math.round(ratingSummary.average) ? "fill-[#c98a3f] text-[#c98a3f]" : "text-stone-300"}
                  />
                ))}
              </div>
              {ratingSummary.average.toFixed(1)} · {ratingSummary.total} ratings
            </a>

            <p className="mt-7 font-display text-4xl text-[#16352c]">${product.price.toFixed(2)}</p>

            <div className="mt-4 flex items-center gap-2">
              {product.stock === 0 && (
                <span className="rounded-full bg-rose-100 px-3 py-1 text-xs font-bold text-rose-600">Out of stock</span>
              )}
              {product.stock > 0 && product.stock <= 10 && (
                <span className="flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-700">
                  <AlertCircle size={13} /> Only {product.stock} left
                </span>
              )}
              {product.stock > 10 && (
                <span className="rounded-full bg-[#dce7d7] px-3 py-1 text-xs font-bold text-[#315443]">In stock</span>
              )}
            </div>

            <div className="mt-7 border-y border-stone-200 py-5">
              {product.description && <p className="text-sm leading-6 text-stone-600">{product.description}</p>}
              <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-[#426054]">
                <Truck className="h-4 w-4" /> Free delivery by {deliveryDate}
              </div>
              <div className="mt-2 flex items-center gap-2 text-xs font-semibold text-[#426054]">
                <ShieldCheck className="h-4 w-4" /> 7-day return policy
              </div>
            </div>

            <div className="mt-6 flex items-center gap-3">
              <span className="text-sm text-stone-500">Quantity</span>
              <div className="flex items-center rounded-full border border-stone-200 bg-white p-1">
                <button
                  type="button"
                  disabled={qty <= 1}
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="rounded-full p-2 text-stone-500 hover:bg-stone-100 disabled:opacity-40"
                >
                  <Minus size={14} />
                </button>
                <span className="w-8 text-center text-sm font-bold">{qty}</span>
                <button
                  type="button"
                  disabled={qty >= product.stock}
                  onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                  className="rounded-full p-2 text-stone-500 hover:bg-stone-100 disabled:opacity-40"
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>

            {/* Admins don't shop — they can only message the seller or take the listing down. */}
            {isAdmin &&
            <div className="mt-6 flex flex-col gap-3">
              <button
                type="button"
                onClick={handleMessageSeller}
                className="flex items-center justify-center gap-2 rounded-full border border-stone-200 px-5 py-3 text-sm font-semibold text-[#16352c] transition hover:bg-[#f7f3ec]"
              >
                <MessageCircle size={16} /> Message seller
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleDeleteProduct}
                className="flex items-center justify-center gap-2 rounded-full border border-rose-200 px-5 py-3 text-sm font-bold text-rose-600 transition hover:bg-rose-50 disabled:cursor-wait disabled:opacity-70"
              >
                <Trash2 size={16} /> {deleting ? 'Removing...' : 'Delete Product'}
              </button>
              {(chatError || deleteError) && (
                <p className="text-sm text-rose-600">{chatError || deleteError}</p>
              )}
            </div>
            }

            {!isAdmin && currentUser && product.seller===currentUser._id &&
            <div className="mt-6">
              <button
                type="button"
                onClick={handleEdit}
                className="flex items-center gap-2 rounded-full border border-stone-200 px-5 py-3 text-sm font-semibold text-[#16352c] transition hover:bg-[#f7f3ec]"
              >
                <Pencil size={16} /> Edit Product
              </button>
              {chatError && (
                <p className="mt-2 text-sm text-rose-600">{chatError}</p>
              )}
            </div>
            }

            {!isAdmin && (!currentUser || product.seller!==currentUser._id) &&
            <div className="mt-6 flex flex-col gap-3">
              <button
                type="button"
                disabled={product.stock === 0}
                onClick={handleAddToCart}
                className="flex items-center justify-center gap-2 rounded-full bg-[#16352c] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#24483c] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {product.stock === 0 ? "Out of stock" : "Add to cart"}
              </button>
              <button
                type="button"
                onClick={handleToggleWishlist}
                className={
                  'flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-bold transition ' +
                  (wishlistIds.includes(product._id)
                    ? 'bg-[#16352c] text-white hover:bg-[#24483c]'
                    : 'bg-[#d9c29e] text-[#16352c] hover:bg-[#ead8b9]')
                }
              >
                <Heart className={wishlistIds.includes(product._id) ? 'h-4 w-4 fill-rose-400 text-rose-400' : 'h-4 w-4'} />
                {wishlistIds.includes(product._id) ? 'Saved to wishlist' : 'Add To WishList'}
              </button>

              <button
                type="button"
                onClick={handleMessageSeller}
                className="flex items-center justify-center gap-2 rounded-full border border-stone-200 px-5 py-3 text-sm font-semibold text-[#16352c] transition hover:bg-[#f7f3ec]"
              >
                <MessageCircle size={16} /> Message seller
              </button>
              {chatError && (
                <p className="text-sm text-rose-600">{chatError}</p>
              )}
            </div>
            }
          </div>
        </div>

        <div id="reviews" className="mt-10 rounded-[2rem] border border-stone-200 bg-white p-6 sm:p-8">
          <h2 className="font-display text-3xl text-[#16352c]">Ratings and reviews</h2>

          <div className="mt-6 grid grid-cols-1 gap-8 md:grid-cols-[220px_1fr]">
            <div className="flex flex-col items-center justify-center rounded-2xl bg-[#f7f3ec] p-5 text-center">
              <p className="font-display text-5xl text-[#16352c]">{ratingSummary.average.toFixed(1)}</p>
              <div className="mt-2 flex items-center gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    size={16}
                    className={i < Math.round(ratingSummary.average) ? "fill-[#c98a3f] text-[#c98a3f]" : "text-stone-300"}
                  />
                ))}
              </div>
              <p className="mt-1 text-xs text-stone-500">{ratingSummary.total} total ratings</p>
            </div>

            <div className="flex flex-col justify-center gap-2">
              {ratingSummary.breakdown.map((b) => (
                <div key={b.stars} className="flex items-center gap-3 text-sm">
                  <span className="w-10 shrink-0 text-stone-500">{b.stars} star</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-stone-100">
                    <div className="h-full bg-[#c98a3f]" style={{ width: `${b.pct}%` }} />
                  </div>
                  <span className="w-10 shrink-0 text-right text-stone-500">{b.pct}%</span>
                </div>
              ))}
            </div>
          </div>

          <div className="my-6 border-t border-stone-100" />

          {currentUser?._id!==product.seller &&
            <>
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-stone-700">{reviews.length + (userReview ? 1 : 0)} reviews</p>
            {!hasUserReviewed ? (
              <button type="button" onClick={() => setShowReviewForm((v) => !v)} className="rounded-full border border-stone-200 px-4 py-2 text-sm font-semibold text-[#16352c] transition hover:bg-[#f7f3ec]">
                Write a review
              </button>
            ) : (
              <span className="text-sm text-stone-500">You have already reviewed this product.</span>
            )}
          </div>

          {showReviewForm && !hasUserReviewed && (
            <div className="mt-4 rounded-2xl border border-stone-200 p-4">
              <p className="mb-2 text-sm font-medium text-stone-700">Your rating</p>
              <div className="flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <button key={i} onClick={() => setReviewStars(i + 1)} aria-label={`Rate ${i + 1} stars`}>
                    <Star size={20} className={i < reviewStars ? "fill-[#c98a3f] text-[#c98a3f]" : "text-stone-300"} />
                  </button>
                ))}
              </div>
              <textarea
                className="market-input mt-3 min-h-24 resize-y"
                placeholder="Share what you liked or didn't like about this product"
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
              />
              {reviewError && <p className="mt-3 text-sm text-rose-600">{reviewError}</p>}
              <div className="mt-3 flex gap-2">
                <button type="button" onClick={handleSubmitReview} className="rounded-full bg-[#16352c] px-4 py-2 text-sm font-semibold text-white hover:bg-[#24483c]">Submit review</button>
                <button type="button" onClick={() => setShowReviewForm(false)} className="rounded-full px-4 py-2 text-sm font-semibold text-stone-500 hover:bg-stone-100">Cancel</button>
              </div>
            </div>
          )}
            </>
          }

          <div className="mt-5 flex flex-col gap-5">
            {userReview && (
              <div className="flex gap-3 rounded-2xl border border-[#e7cba9] bg-[#fdf7ee] p-4">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#eee7dc] text-xs font-bold text-[#16352c]">
                  {(userReview.name || "?").slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-stone-800">{userReview.name} (You)</p>
                    <span className="rounded-full bg-[#f2dec5] px-2 py-0.5 text-[10px] font-semibold text-[#8f552c]">Your review</span>
                  </div>
                  <div className="mt-0.5 flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, j) => (
                      <Star key={j} size={13} className={j < userReview.stars ? "fill-[#c98a3f] text-[#c98a3f]" : "text-stone-300"} />
                    ))}
                  </div>
                  <p className="mt-1.5 text-sm text-stone-500">{userReview.comment}</p>
                </div>
              </div>
            )}
            {reviews.map((r) => (
              <div key={r.id} className="flex gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#eee7dc] text-xs font-bold text-[#16352c]">
                  {(r.name || "?").slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-stone-800">{r.name}</p>
                    <span className="text-xs text-stone-400">{timeAgo(r.date)}</span>
                  </div>
                  <div className="mt-0.5 flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, j) => (
                      <Star key={j} size={13} className={j < r.stars ? "fill-[#c98a3f] text-[#c98a3f]" : "text-stone-300"} />
                    ))}
                  </div>
                  <p className="mt-1.5 text-sm text-stone-500">{r.comment}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {conversationId && currentUser && (
        <div className="fixed bottom-4 left-4 right-4 z-20 h-[420px] overflow-hidden rounded-[1.5rem] border border-stone-200 bg-white shadow-2xl sm:left-auto sm:right-4 sm:w-[360px]">
          <ChatWindow conversationId={conversationId} currentUserId={currentUser._id} />
        </div>
      )}

      <ConfirmDialog
        open={showDeleteConfirm}
        title={`Remove "${product?.name}"?`}
        message="This action can't be undone. The product will be permanently removed from the marketplace."
        onConfirm={confirmDeleteProduct}
        onCancel={() => setShowDeleteConfirm(false)}
        loading={deleting}
      />
    </div>
  )
}
