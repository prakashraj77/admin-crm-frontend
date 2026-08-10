import { useEffect, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Clock, CheckCircle2, XCircle, Users, ArrowUpRight, UserPlus, BellRing } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useNotifications } from '../context/NotificationsContext'
import api from '../lib/api'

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

function StatCard({ label, value, tone = 'text-ink', icon: Icon, index = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.06, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -3 }}
      className="card card-hover p-5 flex flex-col gap-2"
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wide text-ink-faint">{label}</span>
        {Icon && <Icon className="h-4 w-4 text-ink-faint" strokeWidth={1.75} />}
      </div>
      <span className={`font-display text-3xl font-medium ${tone}`}>{value}</span>
    </motion.div>
  )
}

export default function Dashboard() {
  const { token } = useAuth()
  const { notifications } = useNotifications()
  const [counts, setCounts] = useState({ pending: 0, approved: 0, rejected: 0, all: 0 })
  const [pendingDoctors, setPendingDoctors] = useState([])
  const [busyId, setBusyId] = useState(null)

  const load = useCallback(async () => {
    const data = await api.listDoctors(token, 'pending')
    setCounts(data.counts)
    setPendingDoctors(data.doctors)
  }, [token])

  useEffect(() => {
    load()
  }, [load])

  const handleApprove = async (id) => {
    setBusyId(id)
    try {
      await api.approveDoctor(token, id)
      await load()
    } finally {
      setBusyId(null)
    }
  }

  const handleReject = async (id) => {
    const reason = window.prompt('Optional: reason for rejection')
    setBusyId(id)
    try {
      await api.rejectDoctor(token, id, reason || '')
      await load()
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Pending approval" value={counts.pending} tone="text-amber" icon={Clock} index={0} />
        <StatCard label="Approved doctors" value={counts.approved} tone="text-brand" icon={CheckCircle2} index={1} />
        <StatCard label="Rejected" value={counts.rejected} tone="text-danger" icon={XCircle} index={2} />
        <StatCard label="Total registrations" value={counts.all} icon={Users} index={3} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.15 }}
          className="xl:col-span-2 card overflow-hidden"
        >
          <div className="flex items-center justify-between px-5 py-4 border-b border-line">
            <div>
              <h2 className="font-display text-lg font-medium text-ink">Pending approvals</h2>
              <p className="text-xs text-ink-faint">{pendingDoctors.length} doctor{pendingDoctors.length === 1 ? '' : 's'} waiting</p>
            </div>
            <Link to="/doctors" className="btn-ghost text-sm">
              All doctors <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-line">
            {pendingDoctors.map((d, i) => (
              <motion.div
                key={d.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: i * 0.05 }}
                className="flex flex-col sm:flex-row sm:items-center gap-3 px-5 py-4 hover:bg-white/[0.03] transition-colors"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-ink truncate">{d.fullName}</p>
                  <p className="text-xs text-ink-faint truncate">
                    {d.email} {d.clinicName && `· ${d.clinicName}`}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => handleApprove(d.id)}
                    disabled={busyId === d.id}
                    className="btn-primary text-sm disabled:opacity-50"
                  >
                    <CheckCircle2 className="h-4 w-4" /> Approve
                  </button>
                  <button
                    onClick={() => handleReject(d.id)}
                    disabled={busyId === d.id}
                    className="btn-secondary text-sm disabled:opacity-50"
                  >
                    <XCircle className="h-4 w-4" /> Reject
                  </button>
                </div>
              </motion.div>
            ))}
            {pendingDoctors.length === 0 && (
              <div className="px-5 py-10 text-center text-sm text-ink-faint">No pending registrations right now.</div>
            )}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.22 }}
          className="card p-5"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-medium text-ink">Recent activity</h2>
            <BellRing className="h-4 w-4 text-ink-faint" strokeWidth={1.75} />
          </div>
          <div className="space-y-3">
            {notifications.slice(0, 6).map((n) => {
              const Icon = ICONS[n.type] || UserPlus
              return (
                <div key={n.id} className="flex items-start gap-3">
                  <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${ICON_TONE[n.type] || 'bg-white/5 text-ink-soft'}`}>
                    <Icon className="h-4 w-4" strokeWidth={1.75} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm text-ink truncate">{n.message}</p>
                    <p className="text-xs text-ink-faint">{timeAgo(n.createdAt)}</p>
                  </div>
                </div>
              )
            })}
            {notifications.length === 0 && <p className="text-sm text-ink-faint">Nothing yet.</p>}
          </div>
          <Link to="/notifications" className="btn-ghost text-sm mt-4 w-full justify-center">
            All notifications <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </motion.div>
      </div>
    </div>
  )
}
