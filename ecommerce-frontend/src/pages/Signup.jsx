import { Check, Eye, EyeOff, Lock, Mail, Sparkles } from 'lucide-react'
import { postRegisterUser } from "@/services/service"
import { useState } from "react"
import { useNavigate, Link } from 'react-router'

const Signup = () => {
  const navigate = useNavigate()
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [houseNo, setHouseNo] = useState('')
  const [streetNo, setStreetNo] = useState('')
  const [city, setCity] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState([])
  const [submitting, setSubmitting] = useState(false)

  const handelSubmit = async (e) => {
    e.preventDefault()
    setErrors([])
    setSubmitting(true)

    const user = {
      firstName,
      lastName,
      email,
      password,
      confirmPassword,
      houseNo,
      streetNo,
      city,
    }

    try {
      await postRegisterUser(user)
      setFirstName('')
      setLastName('')
      setEmail('')
      setPassword('')
      setConfirmPassword('')
      setHouseNo('')
      setStreetNo('')
      setCity('')
      navigate('/login')
    } catch (error) {
      if (Array.isArray(error.errors)) {
        setErrors(error.errors)
      } else if (error.message) {
        setErrors([{ msg: error.message }])
      } else {
        setErrors([{ msg: 'Signup failed. Please try again.' }])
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

        <div className="mx-auto w-full max-w-md px-2 py-6 sm:px-5">
          <Link to="/" className="font-display text-2xl tracking-tight text-[#16352c]">
            Market Hall<span className="text-[#b27035]">.</span>
          </Link>

          <div className="mt-8">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#b27035]">Your Market Hall account</p>
            <h2 className="mt-3 font-display text-4xl text-[#16352c]">Create a place for yourself.</h2>
            <p className="mt-3 text-sm leading-6 text-stone-500">Start collecting, selling, and talking with the people behind the pieces.</p>
          </div>

          <div className="mt-7 flex rounded-full bg-[#eee7dc] p-1" role="tablist" aria-label="Account mode">
            <button
              type="button"
              role="tab"
              aria-selected="false"
              onClick={() => navigate('/login')}
              className="flex-1 rounded-full px-4 py-2 text-sm font-bold text-stone-500 transition hover:text-[#16352c]"
            >
              Sign in
            </button>
            <span role="tab" aria-selected="true" className="flex-1 rounded-full bg-white px-4 py-2 text-center text-sm font-bold text-[#16352c] shadow-sm">
              Create account
            </span>
          </div>

          {errors.length > 0 && (
            <div className="mt-5 rounded-2xl bg-rose-50 p-4 text-center text-rose-700">
              {errors.map((error, index) => (
                <p key={index} className="text-sm">{error.msg}</p>
              ))}
            </div>
          )}

          <form onSubmit={handelSubmit} className="mt-7 space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block">
                <span className="mb-2 block text-xs font-bold uppercase tracking-[0.13em] text-stone-500">First name</span>
                <input
                  onChange={(e) => setFirstName(e.target.value)}
                  value={firstName}
                  name="firstName"
                  placeholder="Maya"
                  required
                  className="market-input"
                />
              </label>
              <label className="block">
                <span className="mb-2 block text-xs font-bold uppercase tracking-[0.13em] text-stone-500">Last name</span>
                <input
                  onChange={(e) => setLastName(e.target.value)}
                  value={lastName}
                  name="lastName"
                  placeholder="Lewis"
                  className="market-input"
                />
              </label>
            </div>

            <label className="block">
              <span className="mb-2 block text-xs font-bold uppercase tracking-[0.13em] text-stone-500">Email address</span>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                <input
                  onChange={(e) => setEmail(e.target.value)}
                  value={email}
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  required
                  className="market-input pl-11"
                />
              </div>
            </label>

            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block">
                <span className="mb-2 block text-xs font-bold uppercase tracking-[0.13em] text-stone-500">Password</span>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                  <input
                    onChange={(e) => setPassword(e.target.value)}
                    value={password}
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    minLength={8}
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
              <label className="block">
                <span className="mb-2 block text-xs font-bold uppercase tracking-[0.13em] text-stone-500">Confirm password</span>
                <input
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  value={confirmPassword}
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showPassword ? 'text' : 'password'}
                  required
                  className="market-input"
                />
              </label>
            </div>

            <div className="border-t border-stone-100 pt-4">
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.13em] text-stone-500">Delivery address</p>
              <div className="grid gap-4 sm:grid-cols-3">
                <label className="block">
                  <span className="mb-2 block text-xs font-bold uppercase tracking-[0.13em] text-stone-500">House no</span>
                  <input
                    onChange={(e) => setHouseNo(e.target.value)}
                    value={houseNo}
                    name="houseNo"
                    placeholder="18"
                    required
                    className="market-input"
                  />
                </label>
                <label className="block">
                  <span className="mb-2 block text-xs font-bold uppercase tracking-[0.13em] text-stone-500">Street</span>
                  <input
                    onChange={(e) => setStreetNo(e.target.value)}
                    value={streetNo}
                    name="streetNo"
                    placeholder="Willow Lane"
                    required
                    className="market-input"
                  />
                </label>
                <label className="block">
                  <span className="mb-2 block text-xs font-bold uppercase tracking-[0.13em] text-stone-500">City</span>
                  <input
                    onChange={(e) => setCity(e.target.value)}
                    value={city}
                    name="city"
                    placeholder="Portland"
                    required
                    className="market-input"
                  />
                </label>
              </div>
            </div>

            <p className="text-xs leading-5 text-stone-500">By creating an account, you agree to treat other market visitors with care.</p>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#b27035] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#925929] disabled:cursor-wait disabled:opacity-80"
            >
              {submitting ? 'Creating your account...' : 'Create your account'}
            </button>
          </form>
        </div>
      </section>
    </div>
  )
}

export default Signup
