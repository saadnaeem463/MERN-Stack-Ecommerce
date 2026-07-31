import { io } from "socket.io-client"
import { API_URL } from "@/config/api"

// Falls back to localhost:3000 for local dev when VITE_API_URL isn't set.
export const socket = io(API_URL || "http://localhost:3000", {
  withCredentials: true,
  autoConnect: false,
})