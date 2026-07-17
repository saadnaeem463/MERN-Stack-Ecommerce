import { useParams, useNavigate } from 'react-router'
import ChatWindow from '@/components/ChatWindow'
import { Header } from '@/components/Header'
import { ArrowLeft, MessageSquareText } from 'lucide-react'

export default function ConversationPage(){
  const { id } = useParams()
  const navigate = useNavigate()
  const stored = typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('ecommerceUser') || 'null') : null
  const currentUserId = stored?.user?._id

  return (
    <>
      <Header />
      <div className="min-h-[calc(100vh-64px)] bg-slate-50">
        <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
          <button
            onClick={() => navigate('/conversations')}
            className="group mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-emerald-600 transition-colors"
          >
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
            Back to Messages
          </button>

          {id ? (
            <div className="rounded-3xl border border-slate-200/80 bg-white shadow-[0_2px_16px_rgba(0,0,0,0.06)] overflow-hidden">
              <div className="border-b border-slate-100 bg-slate-50/50 px-6 py-4">
                <h1 className="font-semibold text-slate-900 text-[15px]">Conversation</h1>
              </div>
              <div className="h-[65vh]">
                <ChatWindow conversationId={id} currentUserId={currentUserId} />
              </div>
            </div>
          ) : (
            <div className="rounded-3xl border border-slate-200/80 bg-white shadow-[0_2px_16px_rgba(0,0,0,0.06)] flex flex-col items-center justify-center py-20 px-6 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
                <MessageSquareText className="h-8 w-8 text-slate-400" />
              </div>
              <h2 className="text-lg font-semibold text-slate-900">Select a conversation</h2>
              <p className="mt-1 text-sm text-slate-500">Choose a chat from your messages to start talking.</p>
            </div>
          )}
        </div>
      </div>
    </>
  )
}