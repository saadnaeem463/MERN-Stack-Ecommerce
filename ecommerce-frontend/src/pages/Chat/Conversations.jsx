import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { ArrowLeft, MessageCircle, MoreHorizontal, Package, Search, Send } from 'lucide-react'
import { Header } from '../../components/Header'
import { useChat } from '@/hooks/useChat'
import { useShop } from '@/context/ShopContext'
import { API_URL } from '@/config/api'

function lastViewedKey(conversationId) {
  return `conversation_last_viewed_${conversationId}`
}

function formatTime(dateStr) {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  const diffMs = Date.now() - date.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffMins < 1) return 'Just now'
  if (diffMins < 60) return `${diffMins}m`
  if (diffHours < 24) return `${diffHours}h`
  if (diffDays < 2) return 'Yesterday'
  if (diffDays < 7) return `${diffDays}d`
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function formatMessageTime(dateStr) {
  const date = new Date(dateStr || Date.now())
  return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })
}

export default function Conversations() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user: currentUser } = useShop()

  const [conversations, setConversations] = useState([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [draft, setDraft] = useState('')
  const [mobileShowThread, setMobileShowThread] = useState(false)

  const bottomRef = useRef(null)
  const { messages, sendMessage } = useChat(id)

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`${API_URL}/api/chat`, { credentials: 'include' })
        const data = await res.json()
        const list = data.conversations || []

        // No bulk "last message" endpoint exists, so we pull each thread's
        // messages once here to build the inbox preview (last line + time).
        const withPreview = await Promise.all(
          list.map(async (c) => {
            try {
              const msgRes = await fetch(`${API_URL}/api/chat/${c._id}/messages`, { credentials: 'include' })
              const msgData = await msgRes.json()
              const msgs = msgData.messages || []
              return { ...c, lastMessage: msgs[msgs.length - 1] || null }
            } catch {
              return { ...c, lastMessage: null }
            }
          })
        )

        withPreview.sort((a, b) => {
          const at = new Date(a.lastMessage?.createdAt || a.updatedAt || a.createdAt).getTime()
          const bt = new Date(b.lastMessage?.createdAt || b.updatedAt || b.createdAt).getTime()
          return bt - at
        })

        setConversations(withPreview)

        // No conversation selected yet? Default to the most recent one,
        // same as the design's `initialThreadId` default.
        if (!id && withPreview.length > 0) {
          navigate(`/conversations/${withPreview[0]._id}`, { replace: true })
        }
      } catch (err) {
        console.error('Failed to load conversations', err)
      } finally {
        setLoading(false)
      }
    }
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!id) return
    try {
      localStorage.setItem(lastViewedKey(id), new Date().toISOString())
    } catch {
      /* ignore */
    }
  }, [id])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const getOtherParty = (c) => {
    const isBuyer = c.buyer?._id === currentUser?._id
    return isBuyer ? c.seller : c.buyer
  }

  const isUnread = (c) => {
    if (!c.lastMessage) return false
    if (c.lastMessage.sender?._id === currentUser?._id) return false
    try {
      const lastViewed = localStorage.getItem(lastViewedKey(c._id))
      if (!lastViewed) return true
      return new Date(c.lastMessage.createdAt) > new Date(lastViewed)
    } catch {
      return false
    }
  }

  const unreadCount = useMemo(() => conversations.filter(isUnread).length, [conversations, currentUser])

  const visibleThreads = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return conversations
    return conversations.filter((c) => {
      const other = getOtherParty(c)
      const name = `${other?.firstName || ''} ${other?.lastName || ''}`.toLowerCase()
      const product = (c.product?.name || '').toLowerCase()
      return name.includes(q) || product.includes(q)
    })
  }, [conversations, query])

  const activeThread = conversations.find((c) => c._id === id)

  function handleSend(event) {
    event.preventDefault()
    const text = draft.trim()
    if (!text) return
    sendMessage(text)
    setDraft('')
  }

  const tints = ['bg-[#dce7d7]', 'bg-[#ead8c2]', 'bg-[#dce4ef]', 'bg-[#f2dec5]', 'bg-[#e3d9c9]']
  function tintFor(threadId) {
    let sum = 0
    for (let i = 0; i < threadId.length; i++) sum += threadId.charCodeAt(i)
    return tints[sum % tints.length]
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fffdfa]">
        <Header />
        <div className="flex min-h-[calc(100vh-70px)] items-center justify-center">
          <div className="flex items-center gap-3 text-stone-400">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-stone-300 border-t-[#b27035]" />
            <span className="text-sm font-medium">Loading conversations...</span>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#fffdfa]">
      <Header />
      <section className="mx-auto max-w-6xl px-4 pb-12 pt-7 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#b27035]">Your market notes</p>
            <h1 className="mt-2 font-display text-4xl text-[#16352c] sm:text-5xl">Conversations.</h1>
          </div>
          <p className="hidden max-w-xs text-right text-sm leading-6 text-stone-500 sm:block">
            Keep a helpful record of every question, answer, and handover.
          </p>
        </div>

        {conversations.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-[2rem] border border-stone-200 bg-white py-20 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#eee7dc]">
              <MessageCircle className="h-8 w-8 text-[#b27035]" />
            </div>
            <h2 className="font-display text-2xl text-[#16352c]">No conversations yet</h2>
            <p className="mt-1 text-sm text-stone-500">Start chatting with sellers about pieces you're interested in.</p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-[2rem] border border-stone-200 bg-white shadow-[0_18px_50px_rgba(71,57,35,0.07)] lg:grid lg:min-h-[620px] lg:grid-cols-[320px_1fr]">
            {/* Inbox list */}
            <aside className={(mobileShowThread && id ? 'hidden ' : '') + 'border-b border-stone-200 bg-[#f7f3ec] lg:block lg:border-b-0 lg:border-r'}>
              <div className="p-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-2xl text-[#16352c]">Inbox</h2>
                  {unreadCount > 0 && (
                    <span className="rounded-full bg-[#16352c] px-2.5 py-1 text-[10px] font-bold text-white">{unreadCount} new</span>
                  )}
                </div>
                <div className="relative mt-5">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    className="w-full rounded-full border border-stone-200 bg-white py-2.5 pl-10 pr-3 text-sm outline-none focus:border-[#b27035]"
                    placeholder="Search notes"
                  />
                </div>
              </div>

              <div className="overflow-y-auto border-t border-stone-200 lg:max-h-none">
                {visibleThreads.map((c) => {
                  const other = getOtherParty(c)
                  const unread = isUnread(c)
                  const active = c._id === id
                  return (
                    <button
                      key={c._id}
                      type="button"
                      onClick={() => { navigate(`/conversations/${c._id}`); setMobileShowThread(true) }}
                      className={
                        'flex w-full gap-3 border-b border-stone-200 px-5 py-4 text-left transition lg:min-w-0 ' +
                        (active ? 'bg-white' : 'hover:bg-white/60')
                      }
                    >
                      <span className={'flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold text-[#16352c] ' + tintFor(c._id)}>
                        {other?.firstName?.charAt(0)?.toUpperCase() || '?'}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex justify-between gap-2">
                          <span className="truncate text-sm font-bold text-[#16352c]">
                            {other?.firstName} {other?.lastName}
                          </span>
                          <span className="shrink-0 text-[11px] text-stone-400">{formatTime(c.lastMessage?.createdAt || c.updatedAt)}</span>
                        </span>
                        {c.product?.name && <span className="mt-0.5 block truncate text-xs text-[#b27035]">{c.product.name}</span>}
                        <span className="mt-1 flex items-center gap-2">
                          <span className="truncate text-xs text-stone-500">{c.lastMessage ? c.lastMessage.text : 'No messages yet'}</span>
                          {unread && (
                            <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-[#b27035] px-1 text-[9px] font-bold text-white">•</span>
                          )}
                        </span>
                      </span>
                    </button>
                  )
                })}
              </div>
            </aside>

            {/* Thread */}
            <article className={(mobileShowThread && id ? '' : 'hidden ') + 'flex min-h-[500px] flex-col bg-[#fffdfa] lg:block'}>
              {activeThread ? (
                <>
                  <header className="flex items-center justify-between border-b border-stone-200 px-5 py-4 sm:px-6">
                    <div className="flex min-w-0 items-center gap-3">
                      <button
                        type="button"
                        onClick={() => { setMobileShowThread(false); navigate('/conversations') }}
                        className="mr-1 rounded-full p-1.5 text-stone-500 transition hover:bg-[#f7f3ec] hover:text-[#16352c] lg:hidden"
                        aria-label="Back to inbox"
                      >
                        <ArrowLeft className="h-5 w-5" />
                      </button>
                      <span className={'flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold text-[#16352c] ' + tintFor(activeThread._id)}>
                        {getOtherParty(activeThread)?.firstName?.charAt(0)?.toUpperCase() || '?'}
                      </span>
                      <span className="min-w-0">
                        <h2 className="truncate text-sm font-bold text-[#16352c]">
                          {getOtherParty(activeThread)?.firstName} {getOtherParty(activeThread)?.lastName}
                        </h2>
                        {activeThread.product?.name && (
                          <span className="mt-0.5 flex items-center gap-1.5 text-xs text-stone-500">
                            <Package className="h-3.5 w-3.5 text-[#b27035]" /> Regarding {activeThread.product.name}
                          </span>
                        )}
                      </span>
                    </div>
                    <button type="button" aria-label="More conversation actions" className="rounded-full p-2 text-stone-400 transition hover:bg-[#f7f3ec] hover:text-[#16352c]">
                      <MoreHorizontal className="h-5 w-5" />
                    </button>
                  </header>

                  <div className="flex-1 space-y-3 overflow-y-auto bg-[radial-gradient(circle_at_1px_1px,#efe7db_1px,transparent_0)] bg-[size:18px_18px] px-5 py-6 sm:px-7">
                    {messages.length === 0 && (
                      <p className="mx-auto w-fit rounded-full bg-[#eee7dc] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-stone-500">
                        Say hello to start the conversation
                      </p>
                    )}
                    {messages.map((m) => {
                      const senderId = m.sender?._id || m.sender
                      const mine = senderId === currentUser?._id
                      return (
                        <div key={m._id} className={'flex ' + (mine ? 'justify-end' : 'justify-start')}>
                          <div className={'max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-5 shadow-sm ' + (mine ? 'rounded-br-md bg-[#16352c] text-white' : 'rounded-bl-md bg-white text-stone-700')}>
                            <p>{m.text}</p>
                            <p className={'mt-1 text-right text-[10px] ' + (mine ? 'text-[#b9cec0]' : 'text-stone-400')}>{formatMessageTime(m.createdAt)}</p>
                          </div>
                        </div>
                      )
                    })}
                    <div ref={bottomRef} />
                  </div>

                  <form onSubmit={handleSend} className="border-t border-stone-200 bg-white p-3 sm:p-4">
                    <div className="flex items-center gap-2 rounded-2xl border border-stone-200 bg-[#f9f6f0] p-1.5">
                      <input
                        value={draft}
                        onChange={(e) => setDraft(e.target.value)}
                        className="min-w-0 flex-1 bg-transparent px-2 py-2 text-sm outline-none placeholder:text-stone-400"
                        placeholder="Write a thoughtful note…"
                      />
                      <button type="submit" aria-label="Send message" disabled={!draft.trim()} className="rounded-xl bg-[#b27035] p-2.5 text-white transition hover:bg-[#925929] disabled:cursor-not-allowed disabled:opacity-60">
                        <Send className="h-4 w-4" />
                      </button>
                    </div>
                  </form>
                </>
              ) : (
                <div className="flex flex-1 flex-col items-center justify-center text-center">
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#eee7dc]">
                    <MessageCircle className="h-6 w-6 text-[#b27035]" />
                  </div>
                  <h2 className="font-display text-xl text-[#16352c]">Select a conversation</h2>
                  <p className="mt-1 text-sm text-stone-500">Choose a note from your inbox to open the thread.</p>
                </div>
              )}
            </article>
          </div>
        )}
      </section>
    </div>
  )
}
