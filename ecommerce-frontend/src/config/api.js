// In local dev this is left unset, so requests stay relative (e.g. '/api/auth/login')
// and go through the Vite dev proxy configured in vite.config.js.
//
// In production, the frontend (Vercel) and backend (Render) live on different
// domains, so there's no proxy — set VITE_API_URL in your frontend's env vars
// to the backend's full URL, e.g. https://your-backend.onrender.com
export const API_URL = import.meta.env.VITE_API_URL || ''
