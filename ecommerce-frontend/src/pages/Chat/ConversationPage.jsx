import { useParams } from 'react-router'
import ChatWindow from '@/components/ChatWindow'

export default function ConversationPage(){
  const { id } = useParams()
  const stored = typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('ecommerceUser') || 'null') : null
  const currentUserId = stored?.user?._id

  return (
    <div className="p-6">
      <h1 className="mb-4 text-xl font-semibold">Conversation</h1>
      {id ? (
        <div className="max-w-md">
          <ChatWindow conversationId={id} currentUserId={currentUserId} />
        </div>
      ) : (
        <p>Select a conversation.</p>
      )}
    </div>
  )
}
