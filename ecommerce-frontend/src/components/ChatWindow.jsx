"use client"

import { useState, useRef, useEffect } from "react"
import { useChat } from "@/hooks/useChat"
import { Send, CheckCheck } from "lucide-react"

export default function ChatWindow({ conversationId, currentUserId }) {
  const { messages, sendMessage } = useChat(conversationId)
  const [text, setText] = useState("")
  const bottomRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  function handleSend() {
    if (!text.trim()) return
    sendMessage(text)
    setText("")
    inputRef.current?.focus()
  }

  const formatTime = (dateStr) => {
    const date = new Date(dateStr)
    return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })
  }

  const groupMessagesByDate = (msgs) => {
    const groups = {}
    msgs.forEach((m) => {
      const date = new Date(m.createdAt || Date.now())
      const key = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
      if (!groups[key]) groups[key] = []
      groups[key].push(m)
    })
    return groups
  }

  const grouped = groupMessagesByDate(messages)

  return (
    <div className="flex h-full flex-col bg-[#fffdfa]">
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-6">
        {messages.length === 0 && (
          <div className="flex h-full items-center justify-center">
            <div className="text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#eee7dc]">
                <Send className="h-5 w-5 text-[#b27035]" />
              </div>
              <p className="text-sm font-medium text-stone-500">No messages yet</p>
              <p className="mt-0.5 text-xs text-stone-400">Say hello to start the conversation</p>
            </div>
          </div>
        )}

        {Object.entries(grouped).map(([dateLabel, dateMessages]) => (
          <div key={dateLabel} className="space-y-1">
            {/* Date Divider */}
            <div className="flex items-center justify-center py-2">
              <div className="rounded-full bg-[#eee7dc] px-3 py-1 text-[11px] font-medium text-stone-500">
                {dateLabel}
              </div>
            </div>

            {dateMessages.map((m, idx) => {
              const senderId = m.sender?._id || m.sender
              const isMine = senderId === currentUserId
              const showAvatar = !isMine && (idx === 0 || dateMessages[idx - 1]?.sender?._id !== senderId)

              return (
                <div key={m._id} className={`flex ${isMine ? "justify-end" : "justify-start"} group py-0.5`}>
                  <div className={`flex max-w-[75%] ${isMine ? "flex-row-reverse" : "flex-row"} items-end gap-2`}>
                    {/* Avatar (only for others, on first message in streak) */}
                    {!isMine && showAvatar && (
                      <div className="flex-shrink-0 mb-1">
                        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#eee7dc] text-[10px] font-bold text-[#16352c]">
                          {m.sender?.firstName?.charAt(0)?.toUpperCase() || '?'}
                        </div>
                      </div>
                    )}
                    {!isMine && !showAvatar && <div className="w-7 flex-shrink-0" />}

                    {/* Bubble */}
                    <div
                      className={`relative px-3.5 py-2 text-[13px] leading-relaxed shadow-sm ${
                        isMine
                          ? "rounded-2xl rounded-br-sm bg-[#16352c] text-white"
                          : "rounded-2xl rounded-bl-sm border border-stone-100 bg-white text-stone-800"
                      }`}
                    >
                      <p className="whitespace-pre-wrap break-words">{m.text}</p>

                      {/* Timestamp + Read Status */}
                      <div className={`mt-1 flex items-center gap-1 ${isMine ? "justify-end" : "justify-start"}`}>
                        <span className={`text-[10px] ${isMine ? "text-[#c7d6cc]" : "text-stone-400"}`}>
                          {formatTime(m.createdAt || Date.now())}
                        </span>
                        {isMine && (
                          <CheckCheck className="h-3 w-3 text-[#d9c29e]" />
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Input Bar */}
      <div className="border-t border-stone-100 bg-white px-4 py-3">
        <div className="flex items-end gap-2 rounded-2xl border border-stone-200 bg-[#f7f3ec] px-3 py-2 transition-colors focus-within:border-[#b27035] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#e7cba9]">
          <textarea
            ref={inputRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault()
                handleSend()
              }
            }}
            placeholder="Type a message..."
            rows={1}
            className="flex-1 resize-none bg-transparent text-[14px] text-stone-800 placeholder:text-stone-400 focus:outline-none max-h-24 py-1.5"
            style={{ minHeight: '20px' }}
          />
          <button
            onClick={handleSend}
            disabled={!text.trim()}
            className={`flex-shrink-0 flex h-9 w-9 items-center justify-center rounded-xl transition-all duration-200 ${
              text.trim()
                ? "bg-[#b27035] text-white hover:bg-[#925929] hover:scale-105 active:scale-95 shadow-md"
                : "bg-stone-200 text-stone-400 cursor-not-allowed"
            }`}
            aria-label="Send message"
          >
            <Send size={16} className={text.trim() ? "translate-x-[-1px]" : ""} />
          </button>
        </div>
        <p className="mt-1.5 text-center text-[10px] text-stone-300">
          Press Enter to send, Shift + Enter for new line
        </p>
      </div>
    </div>
  )
}
