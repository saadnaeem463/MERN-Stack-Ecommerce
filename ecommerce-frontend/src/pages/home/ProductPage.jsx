"use client"

import { useEffect, useState } from "react"
import { useParams } from "react-router"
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
  ShoppingCart,
  Search,
  User,
  Truck,
  ShieldCheck,
} from "lucide-react"

// --- Header, extract to components/site-header.jsx if you reuse it elsewhere ---
function SiteHeader() {
  return (
    <header className="sticky top-0 z-10 border-b bg-background">
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-6 py-3">
        <span className="text-lg font-bold tracking-tight">yourstore</span>
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search products, brands and categories"
            className="w-full rounded-md border bg-muted/40 py-2 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <Button variant="ghost" size="icon" aria-label="Account">
          <User className="h-5 w-5" />
        </Button>
        <Button variant="ghost" size="icon" className="relative" aria-label="Cart">
          <ShoppingCart className="h-5 w-5" />
          <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-medium text-primary-foreground">
            3
          </span>
        </Button>
      </div>
    </header>
  )
}

// Placeholder until you build a real Review model + /api/products/:id/reviews endpoint
const MOCK_REVIEWS = [
  { name: "Ahmed R.", stars: 5, date: "2 weeks ago", comment: "Sound quality is excellent and battery easily lasts the week. Comfortable for long calls too." },
  { name: "Sana K.", stars: 4, date: "1 month ago", comment: "Great headphones overall, noise cancellation is strong. Wish the case was a bit smaller." },
  { name: "Bilal H.", stars: 5, date: "1 month ago", comment: "Best purchase this year. Delivery was fast and packaging was solid." },
]

export default function ProductPage() {
  const { id } = useParams()
  const [product, setProduct] = useState(null)
  const [qty, setQty] = useState(1)
  const [loading, setLoading] = useState(true)
  const [selectedImage, setSelectedImage] = useState(0)
  const [showReviewForm, setShowReviewForm] = useState(false)
  const [reviewText, setReviewText] = useState("")
  const [reviewStars, setReviewStars] = useState(5)
  const [reviews, setReviews] = useState(MOCK_REVIEWS)

  useEffect(() => {
    async function fetchProduct() {
      try {
        const res = await fetch(`http://localhost:3000/api/products/${id}`)
        const data = await res.json()
        setProduct(data.data)
      } catch (err) {
        console.error("Failed to load product", err)
      } finally {
        setLoading(false)
      }
    }
    if (id) {
      fetchProduct()
    }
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

  // Placeholder distribution — replace with a real aggregation once you store individual reviews
  const breakdown = [
    { stars: 5, pct: 68 },
    { stars: 4, pct: 20 },
    { stars: 3, pct: 7 },
    { stars: 2, pct: 3 },
    { stars: 1, pct: 2 },
  ]

  function handleAddToCart() {
    console.log("Add to cart", product?._id, qty)
  }

  function handleBuyNow() {
    console.log("Buy now", product?._id, qty)
  }

  function handleSubmitReview() {
    if (!reviewText.trim()) return
    setReviews((prev) => [
      { name: "You", stars: reviewStars, date: "Just now", comment: reviewText.trim() },
      ...prev,
    ])
    setReviewText("")
    setReviewStars(5)
    setShowReviewForm(false)
    // POST to your real endpoint here, e.g. /api/products/:id/reviews
  }

  return (
    <div className="min-h-screen bg-muted/20">
      <SiteHeader />

      <div className="mx-auto max-w-6xl px-6 py-6">
        <Breadcrumb className="mb-4">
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
                      i < Math.round(product.rating.stars)
                        ? "fill-amber-400 text-amber-400"
                        : "text-muted-foreground"
                    }
                  />
                ))}
              </div>
              {product.rating.stars.toFixed(1)} · {product.rating.stock} ratings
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

            <div className="mt-5 flex flex-col gap-2">
              <Button disabled={product.stock === 0} onClick={handleAddToCart}>
                {product.stock === 0 ? "Out of stock" : "Add to cart"}
              </Button>
              <Button
                variant="secondary"
                className="bg-amber-400 text-amber-950 hover:bg-amber-500"
                disabled={product.stock === 0}
                onClick={handleBuyNow}
              >
                Buy now
              </Button>
              <Button variant="ghost" className="gap-2">
                <Heart size={16} /> Save for later
              </Button>
            </div>
          </div>
        </div>

        <div id="reviews" className="mt-8 rounded-xl bg-background p-6">
          <h2 className="text-lg font-semibold">Ratings and reviews</h2>

          <div className="mt-5 grid grid-cols-1 gap-8 md:grid-cols-[220px_1fr]">
            <div className="flex flex-col items-center justify-center rounded-lg bg-muted/40 p-5 text-center">
              <p className="text-4xl font-semibold">{product.rating.stars.toFixed(1)}</p>
              <div className="mt-1 flex items-center gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    size={16}
                    className={
                      i < Math.round(product.rating.stars)
                        ? "fill-amber-400 text-amber-400"
                        : "text-muted-foreground"
                    }
                  />
                ))}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">{product.rating.stock} total ratings</p>
            </div>

            <div className="flex flex-col justify-center gap-2">
              {breakdown.map((b) => (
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

          <div className="flex items-center justify-between">
            <p className="text-sm font-medium">{reviews.length} reviews</p>
            <Button variant="outline" size="sm" onClick={() => setShowReviewForm((v) => !v)}>
              Write a review
            </Button>
          </div>

          {showReviewForm && (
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
              <div className="mt-3 flex gap-2">
                <Button size="sm" onClick={handleSubmitReview}>Submit review</Button>
                <Button size="sm" variant="ghost" onClick={() => setShowReviewForm(false)}>Cancel</Button>
              </div>
            </div>
          )}

          <div className="mt-5 flex flex-col gap-5">
            {reviews.map((r, i) => (
              <div key={i} className="flex gap-3">
                <Avatar>
                  <AvatarFallback>{r.name.slice(0, 2).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium">{r.name}</p>
                    <span className="text-xs text-muted-foreground">{r.date}</span>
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
    </div>
  )
}