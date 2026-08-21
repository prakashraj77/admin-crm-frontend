import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { LogIn, Eye, EyeOff, AlertCircle, ShieldCheck, Users, BellRing } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const HIGHLIGHTS = [
  { icon: Users, text: 'Review sign-ups' },
  { icon: BellRing, text: 'Instant alerts' },
  { icon: ShieldCheck, text: 'One-click approve' },
]

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await login(email, password)
      navigate('/', { replace: true })
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen relative flex items-center justify-center px-4 py-12 overflow-hidden">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-md"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1, type: 'spring', stiffness: 240, damping: 18 }}
          className="flex flex-col items-center text-center mb-7"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-admin to-admin-dark text-white shadow-glow mb-4 animate-glow-pulse">
            <ShieldCheck className="h-6 w-6" strokeWidth={2} />
          </div>
          <p className="font-display text-lg font-semibold text-ink leading-none">Zenve Doctors</p>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-ink-faint mt-1">Admin CRM</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.4 }}
          className="card card-hover p-7 sm:p-8"
        >
          <div className="text-center mb-7">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-admin mb-1.5">Admin sign-in</p>
            <h1 className="font-display text-2xl font-medium text-ink mb-1.5">Welcome back</h1>
            <p className="text-sm text-ink-faint">Sign in to review and approve doctor registrations.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Email</label>
              <input
                required
                type="email"
                className="input"
                placeholder="admin@....in"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />
            </div>
            <div>
              <label className="label">Password</label>
              <div className="relative">
                <input
                  required
                  type={showPassword ? 'text' : 'password'}
                  className="input pr-10"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-faint hover:text-ink transition-colors"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-start gap-2.5 rounded-lg bg-danger-light px-4 py-3 text-sm text-danger border border-danger/20"
              >
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <p>{error}</p>
              </motion.div>
            )}

            <button type="submit" disabled={submitting} className="btn-primary w-full justify-center">
              <LogIn className="h-4 w-4" /> {submitting ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <p className="text-xs text-ink-faint mt-6 text-center">
            Seeded admin: <span className="font-mono">Admin Mail</span> / <span className="font-mono">Admin Password</span>
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="flex items-center justify-center gap-5 mt-6"
        >
          {HIGHLIGHTS.map(({ icon: Icon, text }) => (
            <div key={text} className="flex items-center gap-1.5 text-ink-faint">
              <Icon className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span className="text-[11px] font-medium">{text}</span>
            </div>
          ))}
        </motion.div>
      </motion.div>
    </div>
  )
}
