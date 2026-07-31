import { useEffect, useState, useCallback } from "react"
import { socket } from "@/lib/socket"
import { API_URL } from "@/config/api"

export function useChat(conversationId) {
  const [messages, setMessages] = useState([])

  useEffect(() => {
    if (!conversationId) return

    if (!socket.connected) socket.connect()

    async function loadHistory() {
      try {
        const res = await fetch(
          `${API_URL}/api/chat/${conversationId}/messages`,
          { credentials: "include" }
        )
        const data = await res.json()
        setMessages(data.messages || [])
      } catch (err) {
        console.error("Failed to load message history", err)
      }
    }
    loadHistory()

    socket.emit("join_conversation", conversationId)

    function handleIncoming(payload) {
      if (payload.conversation !== conversationId) return
      setMessages((prev) => [...prev, payload])
    }

    socket.on("receive_message", handleIncoming)

    return () => {
      socket.off("receive_message", handleIncoming)
    }
  }, [conversationId])

  const sendMessage = useCallback(
    (text) => {
      if (!text.trim() || !conversationId) return
      socket.emit("send_message", { conversationId, text: text.trim() })
    },
    [conversationId]
  )

  return { messages, sendMessage }
}