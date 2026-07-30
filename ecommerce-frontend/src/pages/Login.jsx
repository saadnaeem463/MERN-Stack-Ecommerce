import { Check, Eye, EyeOff, Lock, Mail, Sparkles } from "lucide-react"
import { postLoginUser } from "@/services/service"
import { useState } from "react"
import { useNavigate, Link } from "react-router"
import { useShop } from "@/context/ShopContext"

const Login = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setError] = useState([])
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()
  const { refreshUser } = useShop()

  const handelSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)

    const user = { email, password }

    try {
      await postLoginUser(user)

      // The login request set the session cookie server-side — re-read
      // the session (not localStorage) so the whole app picks up the
      // logged-in user and role from the same source of truth.
      await refreshUser()

      setEmail('')
      setPassword('')
      navigate('/')
    } catch (error) {
      if (Array.isArray(error.errors)) {
        setError(error.errors)
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#fffdfa]">
      <section className="mx-auto grid min-h-screen max-w-6xl items-center gap-8 px-4 py-6 sm:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:py-12 lg:px-8">
        <div className="relative hidden overflow-hidden rounded-[2rem] bg-[#16352c] px-7 py-10 text-[#f8f4eb] sm:p-11 lg:block">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#d9c29e] text-[#16352c]">
            <Sparkles className="h-5 w-5" />
          </span>
          <p className="mt-8 text-[10px] font-bold uppercase tracking-[0.22em] text-[#d9c29e]">A slower kind of market</p>
          <h1 className="mt-3 max-w-sm font-display text-5xl leading-[0.92] sm:text-6xl">Useful things find their way.</h1>
          <p className="mt-6 max-w-sm text-sm leading-6 text-[#c5d3c7]">
            Meet people who care about the objects they keep, and the stories that travel with them.
          </p>
          <div className="mt-10 space-y-4 border-t border-white/15 pt-6 text-sm text-[#dbe5da]">
            <p className="flex items-center gap-3"><Check className="h-4 w-4 text-[#d9c29e]" /> Buy and sell with a human touch</p>
            <p className="flex items-center gap-3"><Check className="h-4 w-4 text-[#d9c29e]" /> Keep every conversation in one place</p>
            <p className="flex items-center gap-3"><Check className="h-4 w-4 text-[#d9c29e]" /> Discover objects worth keeping</p>
          </div>
          <span className="absolute -bottom-16 -right-16 h-48 w-48 rounded-full border-[22px] border-[#315443]" aria-hidden="true" />
        </div>

        <div className="mx-auto w-full max-w-md px-2 sm:px-5">
          <Link to="/" className="font-display text-2xl tracking-tight text-[#16352c]">
            Market Hall<span className="text-[#b27035]">.</span>
          </Link>

          <div className="mt-8">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#b27035]">Your Market Hall account</p>
            <h2 className="mt-3 font-display text-4xl text-[#16352c]">Welcome back.</h2>
            <p className="mt-3 text-sm leading-6 text-stone-500">Sign in to find your saved pieces, orders, and market notes.</p>
          </div>

          <div className="mt-7 flex rounded-full bg-[#eee7dc] p-1" role="tablist" aria-label="Account mode">
            <span role="tab" aria-selected="true" className="flex-1 rounded-full bg-white px-4 py-2 text-center text-sm font-bold text-[#16352c] shadow-sm">
              Sign in
            </span>
            <button
              type="button"
              role="tab"
              aria-selected="false"
              onClick={() => navigate('/signup')}
              className="flex-1 rounded-full px-4 py-2 text-sm font-bold text-stone-500 transition hover:text-[#16352c]"
            >
              Create account
            </button>
          </div>

          {errors.length > 0 && (
            <div className="mt-5 rounded-2xl bg-rose-50 p-4 text-center text-rose-700">
              {errors.map((error, index) => (
                <p key={index} className="text-sm">{error.msg}</p>
              ))}
            </div>
          )}

          <form onSubmit={handelSubmit} className="mt-7 space-y-5">
            <label className="block">
              <span className="mb-2 block text-xs font-bold uppercase tracking-[0.13em] text-stone-500">Email address</span>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                <input
                  onChange={(e) => setEmail(e.target.value)}
                  value={email}
                  name="email"
                  type="email"
                  required
                  placeholder="you@example.com"
                  className="market-input pl-11"
                />
              </div>
            </label>

            <label className="block">
              <div className="mb-2 flex items-center justify-between text-xs font-bold uppercase tracking-[0.13em] text-stone-500">
                <span>Password</span>
                <a href="#" className="normal-case tracking-normal text-[#b27035] hover:underline">Forgot password?</a>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                <input
                  onChange={(e) => setPassword(e.target.value)}
                  value={password}
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  className="market-input pl-11 pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-stone-400 transition hover:bg-stone-100 hover:text-[#16352c]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#b27035] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#925929] disabled:cursor-wait disabled:opacity-80"
            >
              {submitting ? 'Signing in...' : 'Continue to Market Hall'}
            </button>
          </form>
        </div>
      </section>
    </div>
  )
}

export default Login
