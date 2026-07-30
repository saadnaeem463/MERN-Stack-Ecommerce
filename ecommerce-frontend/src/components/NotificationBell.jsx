"use client"

import { useEffect, useState } from "react"
import { socket } from "@/lib/socket"
import {
  getMyNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "@/services/service"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

// Small "x minutes/hours/days ago" helper, same style used elsewhere in
// this app (ProductPage reviews, ChatWidget conversation previews).
function timeAgo(dateInput) {
  if (!dateInput) return ""
  const date = new Date(dateInput)
  if (isNaN(date.getTime())) return ""

  const seconds = Math.floor((Date.now() - date.getTime()) / 1000)
  if (seconds < 60) return "just now"

  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`

  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`

  const days = Math.floor(hours / 24)
  return `${days}d ago`
}

export function NotificationBell() {
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)

  async function handleMarkAllRead() {
    try {
      await markAllNotificationsRead()
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
      setUnreadCount(0)
    } catch (error) {
      console.error("Failed to mark all notifications read", error)
    }
  }
  // Initial load — this is what makes notifications "already there" when
  // the user logs in, even if the triggering event (e.g. the delivery
  // sweep) happened while they were offline. The data was already saved
  // to the DB by the backend job; we're just fetching it now.
  useEffect(() => {
    getMyNotifications()
      .then((data) => {
        setNotifications(data?.notifications || [])
        setUnreadCount(data?.unreadCount || 0)
      })
      .catch(() => {}) // fine to fail silently here — bell just stays empty
  }, [])

  // Live updates for anyone currently online — same socket connection
  // already used for chat. New notification arrives -> prepend to the
  // list and bump the badge, no refetch needed.
  useEffect(() => {
    if (!socket.connected) socket.connect()

    function handleNewNotification(notification) {
      setNotifications((prev) => [notification, ...prev])
      setUnreadCount((count) => count + 1)
    }

    socket.on("new_notification", handleNewNotification)
    return () => {
      socket.off("new_notification", handleNewNotification)
    }
  }, [])

  async function handleOpenNotification(notification) {
    if (notification.read) return
    try {
      await markNotificationRead(notification._id)
      setNotifications((prev) =>
        prev.map((n) => (n._id === notification._id ? { ...n, read: true } : n))
      )
      setUnreadCount((count) => Math.max(0, count - 1))
    } catch (error) {
      console.error("Failed to mark notification read", error)
    }
  }



  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="relative rounded-full p-2.5 text-[#16352c] transition hover:bg-[#f7f3ec]"
          aria-label="Notifications"
        >
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
          </svg>
          {unreadCount > 0 && (
            <span className="absolute right-1.5 top-1.5 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-[#b27035] px-1 text-[10px] font-bold text-white ring-2 ring-[#fffdfa]">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-80">
        <div className="flex items-center justify-between px-2 py-1.5">
          <DropdownMenuLabel className="p-0 text-sm font-medium">
            Notifications
          </DropdownMenuLabel>
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={handleMarkAllRead}
              className="text-xs font-semibold text-[#b27035] hover:underline"
            >
              Mark all read
            </button>
          )}
        </div>
        <DropdownMenuSeparator />

        {notifications.length === 0 ? (
          <p className="px-2 py-4 text-center text-sm text-muted-foreground">
            No notifications yet.
          </p>
        ) : (
          <div className="max-h-80 overflow-y-auto">
            {notifications.map((n) => (
              <DropdownMenuItem
                key={n._id}
                onClick={() => handleOpenNotification(n)}
                className="flex flex-col items-start gap-0.5 whitespace-normal py-2"
              >
                <div className="flex w-full items-center gap-2">
                  {/* Unread dot */}
                  {!n.read && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />}
                  <p className={`flex-1 text-sm ${n.read ? "text-muted-foreground" : "font-medium"}`}>
                    {n.message}
                  </p>
                </div>
                <span className="pl-3.5 text-xs text-muted-foreground">
                  {timeAgo(n.createdAt)}
                </span>
              </DropdownMenuItem>
            ))}
          </div>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}