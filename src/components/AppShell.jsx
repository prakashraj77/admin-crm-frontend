import { useState } from 'react'
import { Routes, Route, NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { X, ShieldCheck } from 'lucide-react'
import Sidebar from './Sidebar'
import Topbar from './Topbar'
import Dashboard from '../pages/Dashboard'
import Doctors from '../pages/Doctors'
import Notifications from '../pages/Notifications'
import DatabasePage from '../pages/DatabasePage'
import { useAuth } from '../context/AuthContext'

const PAGE_META = {
  '/': { title: 'Good morning', subtitle: 'Doctor approvals and platform activity' },
  '/doctors': { title: 'Doctors', subtitle: 'Review, approve or reject registrations' },
  '/notifications': { title: 'Notifications', subtitle: 'Everything happening across the doctor network' },
  '/database': { title: 'Database', subtitle: 'Connection status for the vetcare data store' },
}

const NAV = [
  { to: '/', label: 'Dashboard' },
  { to: '/doctors', label: 'Doctors' },
  { to: '/notifications', label: 'Notifications' },
  { to: '/database', label: 'Database' },
]

function MobileNav({ open, onClose }) {
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-40 md:hidden">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="absolute left-0 top-0 h-full w-64 bg-[#0D1220]/95 backdrop-blur-xl border-r border-line p-4 shadow-pop flex flex-col"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-admin to-admin-dark text-white">
                  <ShieldCheck className="h-4 w-4" strokeWidth={2} />
                </div>
                <p className="font-display text-lg font-semibold text-ink">Zenve Admin</p>
              </div>
              <button onClick={onClose} className="p-1.5 text-ink-soft" aria-label="Close menu">
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="space-y-0.5">
              {NAV.map(({ to, label }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={to === '/'}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `block rounded-lg px-3 py-2.5 text-sm font-medium ${
                      isActive ? 'bg-admin-light text-admin border border-admin/30' : 'text-ink-soft hover:bg-white/5'
                    }`
                  }
                >
                  {label}
                </NavLink>
              ))}
            </nav>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}

export default function AppShell() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const location = useLocation()
  const { admin } = useAuth()

  const homeMeta = {
    title: `Good morning, ${(admin?.name || 'Admin').split(' ')[0]}`,
    subtitle: 'Doctor approvals and platform activity',
  }
  const meta = location.pathname === '/' ? homeMeta : PAGE_META[location.pathname] || { title: 'Zenve Admin', subtitle: '' }

  return (
    <div className="flex min-h-screen bg-transparent">
      <Sidebar />
      <MobileNav open={mobileNavOpen} onClose={() => setMobileNavOpen(false)} />
      <div className="flex-1 min-w-0 flex flex-col">
        <Topbar title={meta.title} subtitle={meta.subtitle} onMenuClick={() => setMobileNavOpen(true)} />
        <main className="flex-1 px-4 md:px-8 py-6 max-w-[1400px] w-full mx-auto overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            >
              <Routes location={location}>
                <Route path="/" element={<Dashboard />} />
                <Route path="/doctors" element={<Doctors />} />
                <Route path="/notifications" element={<Notifications />} />
                <Route path="/database" element={<DatabasePage />} />
              </Routes>
            </motion.div>
          </AnimatePresence>
        </main>
        <footer className="px-4 md:px-8 py-4 border-t border-line text-xs text-ink-faint">
          {admin?.name || 'Zenve Admin'} · Zenve Admin CRM
        </footer>
      </div>
    </div>
  )
}
