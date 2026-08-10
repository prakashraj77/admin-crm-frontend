import { useState, useRef, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Bell, Menu, LogOut, UserPlus, CheckCircle2, XCircle } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useNotifications } from '../context/NotificationsContext'

const ICONS = {
  doctor_registered: UserPlus,
  doctor_approved: CheckCircle2,
  doctor_rejected: XCircle,
}

const ICON_TONE = {
  doctor_registered: 'bg-amber-light text-amber',
  doctor_approved: 'bg-brand-light text-brand',
  doctor_rejected: 'bg-danger-light text-danger',
}

function timeAgo(iso) {
  const diffMs = Date.now() - new Date(iso).getTime()
  const mins = Math.round(diffMs / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.round(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.round(hrs / 24)}d ago`
}

export default function Topbar({ title, subtitle, onMenuClick }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const { logout } = useAuth()
  const { notifications, unreadCount, markRead } = useNotifications()
  const navigate = useNavigate()

  useEffect(() => {
    function onClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-line bg-paper/70 backdrop-blur-xl px-4 md:px-8 py-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onMenuClick}
          className="md:hidden flex h-9 w-9 items-center justify-center rounded-lg border border-line text-ink-soft shrink-0"
          aria-label="Open menu"
        >
          <Menu className="h-4 w-4" />
        </button>
        <div className="min-w-0">
          <h1 className="font-display text-xl md:text-2xl font-medium text-ink truncate">{title}</h1>
          <p className="text-sm text-ink-faint truncate">{subtitle}</p>
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <div className="relative" ref={ref}>
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => setOpen((v) => !v)}
            className="relative flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface2 text-ink-soft transition-colors hover:bg-white/10"
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4" strokeWidth={1.75} />
            {unreadCount > 0 && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-danger px-1 text-[10px] font-bold text-white shadow-[0_0_8px_rgba(255,107,117,0.7)]"
              >
                {unreadCount}
              </motion.span>
            )}
          </motion.button>

          <AnimatePresence>
            {open && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.97 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                className="absolute right-0 mt-2 w-80 card p-0 overflow-hidden shadow-pop origin-top-right"
              >
                <div className="flex items-center justify-between border-b border-line px-4 py-3">
                  <p className="font-display text-base font-medium text-ink">Notifications</p>
                  {unreadCount > 0 && (
                    <span className="rounded-full bg-danger-light px-2 py-0.5 text-[11px] font-semibold text-danger">
                      {unreadCount} new
                    </span>
                  )}
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {notifications.slice(0, 6).map((n) => {
                    const Icon = ICONS[n.type] || UserPlus
                    return (
                      <button
                        key={n.id}
                        onClick={() => {
                          if (!n.read) markRead(n.id)
                          setOpen(false)
                          navigate('/doctors')
                        }}
                        className={`w-full text-left flex items-start gap-3 px-4 py-3 border-b border-line last:border-b-0 hover:bg-white/5 transition-colors ${
                          !n.read ? 'bg-admin-light/20' : ''
                        }`}
                      >
                        <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${ICON_TONE[n.type] || 'bg-white/5 text-ink-soft'}`}>
                          <Icon className="h-4 w-4" strokeWidth={1.75} />
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-ink truncate">{n.title}</p>
                          <p className="text-xs text-ink-faint line-clamp-2">{n.message}</p>
                          <p className="text-[11px] text-ink-faint mt-0.5">{timeAgo(n.createdAt)}</p>
                        </div>
                      </button>
                    )
                  })}
                  {notifications.length === 0 && (
                    <div className="px-4 py-8 text-center text-sm text-ink-faint">No notifications yet.</div>
                  )}
                </div>
                <Link
                  to="/notifications"
                  onClick={() => setOpen(false)}
                  className="block text-center text-sm font-medium text-admin px-4 py-3 border-t border-line hover:bg-white/5"
                >
                  View all notifications
                </Link>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={handleLogout}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface2 text-ink-soft transition-colors hover:bg-danger-light hover:text-danger hover:border-danger/30"
          aria-label="Log out"
          title="Log out"
        >
          <LogOut className="h-4 w-4" strokeWidth={1.75} />
        </motion.button>
      </div>
    </header>
  )
}
