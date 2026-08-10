import { useEffect, useState, useCallback } from 'react'
import { Search, CheckCircle2, XCircle, Phone, Mail, Building2 } from 'lucide-react'
import StatusBadge from '../components/StatusBadge'
import { useAuth } from '../context/AuthContext'
import api from '../lib/api'

const TABS = [
  { key: 'pending', label: 'Pending' },
  { key: 'approved', label: 'Approved' },
  { key: 'rejected', label: 'Rejected' },
  { key: 'all', label: 'All' },
]

function statusLabel(status) {
  if (status === 'pending') return 'Pending'
  if (status === 'approved') return 'Approved'
  if (status === 'rejected') return 'Rejected'
  return status
}

export default function Doctors() {
  const { token } = useAuth()
  const [tab, setTab] = useState('pending')
  const [query, setQuery] = useState('')
  const [doctors, setDoctors] = useState([])
  const [counts, setCounts] = useState({ pending: 0, approved: 0, rejected: 0, all: 0 })
  const [busyId, setBusyId] = useState(null)

  const load = useCallback(async () => {
    const data = await api.listDoctors(token, tab)
    setDoctors(data.doctors)
    setCounts(data.counts)
  }, [token, tab])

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

  const filtered = doctors.filter((d) => {
    const q = query.toLowerCase()
    return (
      d.fullName.toLowerCase().includes(q) ||
      d.email.toLowerCase().includes(q) ||
      (d.clinicName || '').toLowerCase().includes(q)
    )
  })

  return (
    <div className="space-y-6">
      <div className="relative w-full sm:w-80">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-faint" />
        <input
          className="input pl-9"
          placeholder="Search name, email or clinic"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`rounded-full px-3.5 py-1.5 text-sm font-medium border transition-colors ${
              tab === t.key ? 'bg-admin text-white border-admin' : 'bg-surface text-ink-soft border-line hover:bg-white/5'
            }`}
          >
            {t.label} ({counts[t.key] ?? 0})
          </button>
        ))}
      </div>

      <div className="card divide-y divide-line overflow-hidden">
        {filtered.map((d) => (
          <div key={d.id} className="flex flex-col lg:flex-row lg:items-center gap-3 px-5 py-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-sm font-semibold text-ink truncate">{d.fullName}</p>
                <StatusBadge status={statusLabel(d.status)} />
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1 text-xs text-ink-faint">
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5" /> {d.email}
                </span>
                {d.phone && (
                  <span className="inline-flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5" /> {d.phone}
                  </span>
                )}
                {d.clinicName && (
                  <span className="inline-flex items-center gap-1.5">
                    <Building2 className="h-3.5 w-3.5" /> {d.clinicName}
                  </span>
                )}
              </div>
              {d.qualification && <p className="text-xs text-ink-faint mt-1">{d.qualification}</p>}
              {d.status === 'rejected' && d.rejectionReason && (
                <p className="text-xs text-danger mt-1">Reason: {d.rejectionReason}</p>
              )}
            </div>
            {d.status === 'pending' && (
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
            )}
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="px-5 py-10 text-center text-sm text-ink-faint">No doctors match this view.</div>
        )}
      </div>
    </div>
  )
}
