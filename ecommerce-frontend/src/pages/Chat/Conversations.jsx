import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'

export default function Conversations() {
  const [conversations, setConversations] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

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

  if (loading) return <p className="p-6">Loading...</p>
  if (conversations.length === 0) return <p className="p-6">No conversations yet.</p>

  return (
    <div className="p-6">
      <h1 className="mb-4 text-xl font-semibold">Conversations</h1>
      <ul className="space-y-2">
        {conversations.map((c) => (
          <li key={c._id}>
            <button
              onClick={() => navigate(`/conversations/${c._id}`)}
              className="w-full rounded-lg border p-3 text-left hover:bg-muted"
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium">{c.product?.name || 'Conversation'}</div>
                  <div className="text-sm text-muted-foreground">With: {c.buyer?._id === (JSON.parse(localStorage.getItem('ecommerceUser')||'null')?.user?._id) ? c.seller?.firstName + ' ' + c.seller?.lastName : c.buyer?.firstName + ' ' + c.buyer?.lastName}</div>
                </div>
                <div className="text-sm text-muted-foreground">{new Date(c.updatedAt || c.createdAt).toLocaleString()}</div>
              </div>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
