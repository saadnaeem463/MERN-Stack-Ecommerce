import { Header } from '@/components/Header'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { MessageCircle, Clock, ChevronRight, Package, User } from 'lucide-react'

export default function Conversations() {
  const [conversations, setConversations] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  const currentUser = JSON.parse(localStorage.getItem('ecommerceUser') || 'null')?.user

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch('/api/chat', { credentials: 'include' })
        const data = await res.json()
        setConversations(data.conversations || [])
      } catch (err) {
        console.error('Failed to load conversations', err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const getOtherParty = (c) => {
    const isBuyer = c.buyer?._id === currentUser?._id
    return isBuyer ? c.seller : c.buyer
  }

  const formatTime = (dateStr) => {
    const date = new Date(dateStr)
    const now = new Date()
    const diffMs = now - date
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 1) return 'Just now'
    if (diffMins < 60) return `${diffMins}m ago`
    if (diffHours < 24) return `${diffHours}h ago`
    if (diffDays < 7) return `${diffDays}d ago`
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }

  if (loading) {
    return (
      <>
        <Header />
        <div className="min-h-[calc(100vh-64px)] bg-slate-50 flex items-center justify-center">
          <div className="flex items-center gap-3 text-slate-400">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-slate-300 border-t-emerald-500" />
            <span className="text-sm font-medium">Loading conversations...</span>
          </div>
        </div>
      </>
    )
  }

  if (conversations.length === 0) {
    return (
      <>
        <Header />
        <div className="min-h-[calc(100vh-64px)] bg-slate-50 flex items-center justify-center px-4">
          <div className="text-center max-w-sm">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
              <MessageCircle className="h-8 w-8 text-slate-400" />
            </div>
            <h2 className="text-lg font-semibold text-slate-900">No conversations yet</h2>
            <p className="mt-1 text-sm text-slate-500">Start chatting with sellers about products you're interested in.</p>
            <Link
              to="/"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 transition-colors"
            >
              Browse Products
            </Link>
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      <Header />
      <div className="min-h-[calc(100vh-64px)] bg-slate-50">
        <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
          {/* Page Header */}
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Messages</h1>
              <p className="mt-1 text-sm text-slate-500">
                {conversations.length} active conversation{conversations.length !== 1 ? 's' : ''}
              </p>
            </div>
            <Link
              to="/"
              className="hidden sm:inline-flex items-center gap-2 rounded-full bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 transition-colors"
            >
              <Package className="h-4 w-4" />
              Browse Products
            </Link>
          </div>

          {/* Conversations List */}
          <div className="space-y-3">
            {conversations.map((c) => {
              const otherParty = getOtherParty(c)
              const productName = c.product?.name || 'Conversation'
              const lastActive = c.updatedAt || c.createdAt

              return (
                <button
                  key={c._id}
                  onClick={() => navigate(`/conversations/${c._id}`)}
                  className="group w-full rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition-all hover:shadow-md hover:border-emerald-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 sm:p-5"
                >
                  <div className="flex items-start gap-4">
                    {/* Avatar */}
                    <div className="flex-shrink-0">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 font-semibold text-lg">
                        {otherParty?.firstName?.charAt(0)?.toUpperCase() || '?'}
                      </div>
                    </div>

                    {/* Content */}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-slate-900 truncate">
                              {otherParty?.firstName} {otherParty?.lastName}
                            </span>
                            <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                              <Package className="mr-1 h-3 w-3" />
                              {productName}
                            </span>
                          </div>
                          <div className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
                            <User className="h-3.5 w-3.5" />
                            <span>
                              {c.buyer?._id === currentUser?._id ? 'You are the buyer' : 'You are the seller'}
                            </span>
                          </div>
                        </div>

                        {/* Time */}
                        <div className="flex-shrink-0 flex items-center gap-1 text-xs text-slate-400">
                          <Clock className="h-3 w-3" />
                          {formatTime(lastActive)}
                        </div>
                      </div>

                      {/* Bottom row with chevron */}
                      <div className="mt-3 flex items-center justify-between">
                        <span className="text-xs text-emerald-600 font-medium group-hover:underline">
                          Open conversation
                        </span>
                        <ChevronRight className="h-4 w-4 text-slate-300 group-hover:text-emerald-500 transition-colors" />
                      </div>
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </>
  )
}