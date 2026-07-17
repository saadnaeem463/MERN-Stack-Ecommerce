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
    <div className="flex h-full flex-col">
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-6">
        {messages.length === 0 && (
          <div className="flex h-full items-center justify-center">
            <div className="text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
                <Send className="h-5 w-5 text-slate-400" />
              </div>
              <p className="text-sm text-slate-400 font-medium">No messages yet</p>
              <p className="text-xs text-slate-300 mt-0.5">Say hello to start the conversation</p>
            </div>
          </div>
        )}

        {Object.entries(grouped).map(([dateLabel, dateMessages]) => (
          <div key={dateLabel} className="space-y-1">
            {/* Date Divider */}
            <div className="flex items-center justify-center py-2">
              <div className="rounded-full bg-slate-200/70 px-3 py-1 text-[11px] font-medium text-slate-500">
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
                        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold">
                          {m.sender?.firstName?.charAt(0)?.toUpperCase() || '?'}
                        </div>
                      </div>
                    )}
                    {!isMine && !showAvatar && <div className="w-7 flex-shrink-0" />}

                    {/* Bubble */}
                    <div
                      className={`relative px-3.5 py-2 text-[13px] leading-relaxed shadow-sm ${
                        isMine
                          ? "rounded-2xl rounded-br-sm bg-emerald-600 text-white"
                          : "rounded-2xl rounded-bl-sm bg-white text-slate-800 border border-slate-100"
                      }`}
                    >
                      <p className="whitespace-pre-wrap break-words">{m.text}</p>

                      {/* Timestamp + Read Status */}
                      <div className={`mt-1 flex items-center gap-1 ${isMine ? "justify-end" : "justify-start"}`}>
                        <span className={`text-[10px] ${isMine ? "text-emerald-200" : "text-slate-400"}`}>
                          {formatTime(m.createdAt || Date.now())}
                        </span>
                        {isMine && (
                          <CheckCheck className="h-3 w-3 text-emerald-300" />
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
      <div className="border-t border-slate-100 bg-white px-4 py-3">
        <div className="flex items-end gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 transition-colors focus-within:border-emerald-300 focus-within:bg-white focus-within:ring-2 focus-within:ring-emerald-500/10">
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
            className="flex-1 resize-none bg-transparent text-[14px] text-slate-800 placeholder:text-slate-400 focus:outline-none max-h-24 py-1.5"
            style={{ minHeight: '20px' }}
          />
          <button
            onClick={handleSend}
            disabled={!text.trim()}
            className={`flex-shrink-0 flex h-9 w-9 items-center justify-center rounded-xl transition-all duration-200 ${
              text.trim()
                ? "bg-emerald-600 text-white hover:bg-emerald-700 hover:scale-105 active:scale-95 shadow-md shadow-emerald-600/20"
                : "bg-slate-200 text-slate-400 cursor-not-allowed"
            }`}
            aria-label="Send message"
          >
            <Send size={16} className={text.trim() ? "translate-x-[-1px]" : ""} />
          </button>
        </div>
        <p className="mt-1.5 text-center text-[10px] text-slate-300">
          Press Enter to send, Shift + Enter for new line
        </p>
      </div>
    </div>
  )
}