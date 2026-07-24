"use client"

import { useCallback, useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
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
} from "lucide-react"
import { Header } from "../../components/Header"
import {
  addItemToCart,
  addToWishList,
  fetchCart,
  getReview,
  postReview,
  postReport,
  startConversation,
} from "@/services/service"
import ChatWindow from "@/components/ChatWindow"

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

// Same pattern your Header component uses to read the logged-in user —
// no extra network call, no new auth mechanism, just reads the same key.
function getStoredUser() {
  try {
    const raw = localStorage.getItem("ecommerceUser")
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return parsed?.user ?? null
  } catch {
    return null
  }
}

export default function ProductPage() {
  const navigate=useNavigate()
  const { id } = useParams()
  const [product, setProduct] = useState(null)
  const [qty, setQty] = useState(1)
  const [loading, setLoading] = useState(true)
  const [cart, setCart] = useState([])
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
  const [currentUser] = useState(() => getStoredUser())
  console.log(currentUser)
  const [conversationId, setConversationId] = useState(null)
  const [chatError, setChatError] = useState("")


  const refreshCart = useCallback(async () => {
    try {
      const response = await fetchCart()
      setCart(response?.data || null)
    } catch (err) {
      console.error("Failed to refresh cart:", err)
    }
  }, [])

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
        const res = await fetch(`/api/products/${id}`)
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
      void refreshCart()
    }
  }, [id, getProdReviews, refreshCart])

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
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 p-6 md:grid-cols-2">
        <Skeleton className="h-[480px] w-full rounded-xl" />
        <div className="space-y-4">
          <Skeleton className="h-6 w-1/3" />
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="h-6 w-1/4" />
          <Skeleton className="h-24 w-full" />
        </div>
      </div>
    )
  }

  if (!product) {
    return <p className="p-6 text-center text-muted-foreground">Product not found.</p>
  }

  const stockStatus =
    product.stock === 0
      ? { label: "Out of stock", color: "text-destructive bg-destructive/10" }
      : product.stock <= 10
      ? { label: `Only ${product.stock} left`, color: "text-amber-600 bg-amber-100 dark:bg-amber-950" }
      : { label: "In stock", color: "text-green-600 bg-green-100 dark:bg-green-950" }

  const images = product.images.length > 0 ? product.images : product.image ? [product.image] : []

  const deliveryDate = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
  })

  // Real breakdown now comes from ratingSummary, populated via getProdReviews()

  async function handleAddToCart() {
    try {
      await addItemToCart(product?._id, qty)
      await refreshCart()
      setQty(1)
    } catch (error) {
      console.error("Failed to add item to cart", error)
    }
  }

  async function handleAddToWishList() {
    const response=await addToWishList(product?._id)
    console.log(response)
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
    <div className="min-h-screen bg-muted/20">
      <Header cart={cart} />

      <div className="mx-auto max-w-6xl px-6 py-6 pt-28">
        <div className="mb-4 flex items-center justify-between gap-3">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href="/">Home</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink href={`/category/${product.category.toLowerCase()}`}>
                  {product.category}
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>{product.name}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>

          {currentUser && (
            <Button
              variant="ghost"
              size="sm"
              className="gap-1.5 text-muted-foreground hover:text-destructive"
              onClick={() => {
                setReportSubmitted(false)
                setShowReportForm((v) => !v)
              }}
            >
              <Flag size={14} />
              Report
            </Button>
          )}
        </div>

        {showReportForm && (
          <div className="mb-6 rounded-xl border border-destructive/30 bg-destructive/5 p-4">
            <p className="mb-3 text-sm font-medium">Report this product</p>

            <div className="flex flex-wrap gap-2">
              {REPORT_REASONS.map((reason) => (
                <button
                  key={reason}
                  type="button"
                  onClick={() => setReportReason(reason)}
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                    reportReason === reason
                      ? "border-destructive bg-destructive text-destructive-foreground"
                      : "border-muted-foreground/30 text-muted-foreground hover:border-destructive/50"
                  }`}
                >
                  {reason}
                </button>
              ))}
            </div>

            <Textarea
              className="mt-3"
              placeholder="Add any extra details that would help admins review this (optional)"
              value={reportDetails}
              onChange={(e) => setReportDetails(e.target.value)}
            />

            {reportError && (
              <p className="mt-3 text-sm text-destructive">{reportError}</p>
            )}

            <div className="mt-3 flex gap-2">
              <Button
                size="sm"
                variant="destructive"
                onClick={handleSubmitReport}
                disabled={reportSubmitting}
              >
                {reportSubmitting ? "Submitting..." : "Submit report"}
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setShowReportForm(false)}>
                Cancel
              </Button>
            </div>
          </div>
        )}

        {reportSubmitted && !showReportForm && (
          <div className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            Thanks — your report has been sent to our team for review.
          </div>
        )}

        <div className="grid grid-cols-1 gap-10 rounded-xl bg-background p-6 md:grid-cols-[100px_1fr_360px]">
          <div className="hidden flex-col gap-3 md:flex">
            {images.map((src, i) => (
              <button
                key={i}
                onClick={() => setSelectedImage(i)}
                className={`h-20 w-20 overflow-hidden rounded-lg border-2 ${
                  selectedImage === i ? "border-primary" : "border-transparent"
                }`}
              >
                <img src={src} alt={`${product.name} thumbnail ${i + 1}`} className="h-full w-full object-cover" />
              </button>
            ))}
          </div>

          <div>
            <div className="flex h-[420px] w-full items-center justify-center overflow-hidden rounded-xl bg-muted md:h-[500px]">
              {images.length > 0 ? (
                <img
                  src={images[selectedImage]}
                  alt={`${product.name} — image ${selectedImage + 1}`}
                  className="h-full w-full object-contain"
                />
              ) : (
                <span className="text-muted-foreground">No image available</span>
              )}
            </div>
            <div className="mt-3 flex gap-3 md:hidden">
              {images.map((src, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedImage(i)}
                  className={`h-16 w-16 overflow-hidden rounded-lg border-2 ${
                    selectedImage === i ? "border-primary" : "border-transparent"
                  }`}
                >
                  <img src={src} alt={`${product.name} thumbnail ${i + 1}`} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>

            <Separator className="my-6" />

            <h1 className="text-2xl font-semibold">{product.name}</h1>

            <a
              href="#reviews"
              className="mt-2 flex w-fit items-center gap-2 text-sm text-muted-foreground hover:underline"
            >
              <div className="flex items-center gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    size={15}
                    className={
                      i < Math.round(ratingSummary.average)
                        ? "fill-amber-400 text-amber-400"
                        : "text-muted-foreground"
                    }
                  />
                ))}
              </div>
              {ratingSummary.average.toFixed(1)} · {ratingSummary.total} ratings
            </a>

            {product.description && (
              <p className="mt-5 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                {product.description}
              </p>
            )}
          </div>

          <div className="h-fit rounded-xl border p-5">
            <p className="text-3xl font-semibold">${product.price.toFixed(2)}</p>
            <Badge variant="secondary" className="mt-2">
              {product.category}
            </Badge>

            <div
              className={`mt-4 inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium ${stockStatus.color}`}
            >
              {product.stock > 0 && product.stock <= 10 && <AlertCircle size={13} />}
              {stockStatus.label}
            </div>

            <div className="mt-4 flex items-start gap-2 text-sm text-muted-foreground">
              <Truck size={16} className="mt-0.5 shrink-0" />
              <span>Free delivery by <strong className="text-foreground">{deliveryDate}</strong></span>
            </div>
            <div className="mt-2 flex items-start gap-2 text-sm text-muted-foreground">
              <ShieldCheck size={16} className="mt-0.5 shrink-0" />
              <span>7-day return policy</span>
            </div>

            <Separator className="my-4" />

            <div className="flex items-center gap-3">
              <span className="text-sm text-muted-foreground">Quantity</span>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8"
                  disabled={qty <= 1}
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                >
                  <Minus size={14} />
                </Button>
                <span className="w-4 text-center text-sm">{qty}</span>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8"
                  disabled={qty >= product.stock}
                  onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                >
                  <Plus size={14} />
                </Button>
              </div>
            </div>

              {product.seller===currentUser._id &&  
              <>
              <Button variant="outline" className="gap-2" onClick={handleEdit}>
                <MessageCircle size={16} /> Edit Product
              </Button>
              {chatError && (
                <p className="text-sm text-destructive">{chatError}</p>
              )} 
              </>
              }

              {product.seller!==currentUser._id &&  
              <>
              <div className="mt-5 flex flex-col gap-2">
                <Button disabled={product.stock === 0} onClick={handleAddToCart}>
                  {product.stock === 0 ? "Out of stock" : "Add to cart"}
                </Button>
                <Button
                  variant="secondary"
                  className="bg-amber-400 text-amber-950 hover:bg-amber-500"
                  disabled={product.stock === 0}
                  onClick={handleAddToWishList}
                >
                  Add To WishList
                </Button>
                
                <Button variant="outline" className="gap-2" onClick={handleMessageSeller}>
                  <MessageCircle size={16} /> Message seller
                </Button>
                {chatError && (
                  <p className="text-sm text-destructive">{chatError}</p>
                )}
              </div>
              
              </>
              }
          </div>
        </div>

        <div id="reviews" className="mt-8 rounded-xl bg-background p-6">
          <h2 className="text-lg font-semibold">Ratings and reviews</h2>

          <div className="mt-5 grid grid-cols-1 gap-8 md:grid-cols-[220px_1fr]">
            <div className="flex flex-col items-center justify-center rounded-lg bg-muted/40 p-5 text-center">
              <p className="text-4xl font-semibold">{ratingSummary.average.toFixed(1)}</p>
              <div className="mt-1 flex items-center gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    size={16}
                    className={
                      i < Math.round(ratingSummary.average)
                        ? "fill-amber-400 text-amber-400"
                        : "text-muted-foreground"
                    }
                  />
                ))}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">{ratingSummary.total} total ratings</p>
            </div>

            <div className="flex flex-col justify-center gap-2">
              {ratingSummary.breakdown.map((b) => (
                <div key={b.stars} className="flex items-center gap-3 text-sm">
                  <span className="w-10 shrink-0 text-muted-foreground">{b.stars} star</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                    <div className="h-full bg-amber-400" style={{ width: `${b.pct}%` }} />
                  </div>
                  <span className="w-10 shrink-0 text-right text-muted-foreground">{b.pct}%</span>
                </div>
              ))}
            </div>
          </div>

          <Separator className="my-6" />
          
          {currentUser._id!==product.seller &&   
            <>
            
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium">{reviews.length + (userReview ? 1 : 0)} reviews</p>
            {!hasUserReviewed ? (
              <Button variant="outline" size="sm" onClick={() => setShowReviewForm((v) => !v)}>
                Write a review
              </Button>
            ) : (
              <span className="text-sm text-muted-foreground">You have already reviewed this product.</span>
            )}
          </div>

          {showReviewForm && !hasUserReviewed && (
            <div className="mt-4 rounded-lg border p-4">
              <p className="mb-2 text-sm font-medium">Your rating</p>
              <div className="flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <button key={i} onClick={() => setReviewStars(i + 1)} aria-label={`Rate ${i + 1} stars`}>
                    <Star
                      size={20}
                      className={i < reviewStars ? "fill-amber-400 text-amber-400" : "text-muted-foreground"}
                    />
                  </button>
                ))}
              </div>
              <Textarea
                className="mt-3"
                placeholder="Share what you liked or didn't like about this product"
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
              />
              {reviewError && (
                <p className="mt-3 text-sm text-destructive">{reviewError}</p>
              )}
              <div className="mt-3 flex gap-2">
                <Button size="sm" onClick={handleSubmitReview}>Submit review</Button>
                <Button size="sm" variant="ghost" onClick={() => setShowReviewForm(false)}>Cancel</Button>
              </div>
            </div>
          )}
            </>
          }

          <div className="mt-5 flex flex-col gap-5">
            {userReview && (
              <div className="flex gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4">
                <Avatar>
                  <AvatarFallback>{(userReview.name || "?").slice(0, 2).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium">{userReview.name} (You)</p>
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800">Your review</span>
                  </div>
                  <div className="mt-0.5 flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, j) => (
                      <Star
                        key={j}
                        size={13}
                        className={j < userReview.stars ? "fill-amber-400 text-amber-400" : "text-muted-foreground"}
                      />
                    ))}
                  </div>
                  <p className="mt-1.5 text-sm text-muted-foreground">{userReview.comment}</p>
                </div>
              </div>
            )}
            {reviews.map((r) => (
              <div key={r.id} className="flex gap-3">
                <Avatar>
                  <AvatarFallback>{(r.name || "?").slice(0, 2).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium">{r.name}</p>
                    <span className="text-xs text-muted-foreground">{timeAgo(r.date)}</span>
                  </div>
                  <div className="mt-0.5 flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, j) => (
                      <Star
                        key={j}
                        size={13}
                        className={j < r.stars ? "fill-amber-400 text-amber-400" : "text-muted-foreground"}
                      />
                    ))}
                  </div>
                  <p className="mt-1.5 text-sm text-muted-foreground">{r.comment}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {conversationId && currentUser && (
        <div className="fixed bottom-4 right-4 z-20">
          <ChatWindow conversationId={conversationId} currentUserId={currentUser._id} />
        </div>
      )}
    </div>
  )
}