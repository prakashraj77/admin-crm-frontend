import { useEffect, useState, useCallback } from 'react'
import { Database, CheckCircle2, XCircle, RefreshCcw, HardDrive, Clock, FolderOpen, Server, AlertTriangle } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import api from '../lib/api'

function formatBytes(bytes) {
  if (!bytes && bytes !== 0) return '—'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

function formatDate(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

export default function DatabasePage() {
  const { token } = useAuth()
  const [info, setInfo] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await api.database(token)
      setInfo(data)
    } catch (err) {
      setError(err.message || 'Could not reach the database.')
      setInfo(null)
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    load()
  }, [load])

  const connected = Boolean(info?.connected)
  const isMysql = info?.driver === 'mysql'

  return (
    <div className="space-y-6">
      <div className="card p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className={`flex h-12 w-12 items-center justify-center rounded-xl ${connected ? 'bg-brand-light text-brand' : 'bg-danger-light text-danger'}`}>
              <Database className="h-6 w-6" strokeWidth={1.75} />
            </span>
            <div>
              <p className="font-display text-xl font-medium text-ink">
                {info?.name ? info.name.charAt(0).toUpperCase() + info.name.slice(1) : 'vetcare'}
              </p>
              <p className="text-sm text-ink-faint">{info?.type || 'Database'}</p>
            </div>
          </div>
          <button onClick={load} disabled={loading} className="btn-secondary text-sm">
            <RefreshCcw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </button>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          {connected ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-light px-3 py-1.5 text-sm font-semibold text-brand">
              <CheckCircle2 className="h-4 w-4" /> Connected
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-danger-light px-3 py-1.5 text-sm font-semibold text-danger">
              <XCircle className="h-4 w-4" /> {error ? 'Not reachable' : 'Disconnected'}
            </span>
          )}
          {info?.driver && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-admin-light px-3 py-1.5 text-sm font-semibold text-admin">
              <Server className="h-4 w-4" /> {isMysql ? 'MySQL driver' : 'JSON file driver'}
            </span>
          )}
        </div>

        {error && <p className="text-sm text-danger mt-3">{error}</p>}
        {info && !connected && info.error && (
          <div className="flex items-start gap-2.5 rounded-lg bg-danger-light px-4 py-3 text-sm text-danger mt-4">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
            <p>{info.error} — check DB_HOST / DB_USER / DB_PASSWORD in the backend's .env, and that MySQL is running.</p>
          </div>
        )}
      </div>

      {info && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="card p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint">Doctors</p>
              <p className="font-display text-3xl font-medium text-ink mt-2">{info.counts?.doctors ?? 0}</p>
            </div>
            <div className="card p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint">Admins</p>
              <p className="font-display text-3xl font-medium text-ink mt-2">{info.counts?.admins ?? 0}</p>
            </div>
            <div className="card p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint">Notifications</p>
              <p className="font-display text-3xl font-medium text-ink mt-2">{info.counts?.notifications ?? 0}</p>
            </div>
          </div>

          <div className="card p-6">
            <p className="font-display text-lg font-medium text-ink mb-4">Connection details</p>
            <dl className="space-y-3 text-sm">
              {isMysql ? (
                <div className="flex items-start gap-3">
                  <Server className="h-4 w-4 text-ink-faint mt-0.5 shrink-0" />
                  <div className="min-w-0">
                    <dt className="text-ink-faint text-xs">Host</dt>
                    <dd className="font-mono text-ink break-all">{info.host}</dd>
                  </div>
                </div>
              ) : (
                <div className="flex items-start gap-3">
                  <FolderOpen className="h-4 w-4 text-ink-faint mt-0.5 shrink-0" />
                  <div className="min-w-0">
                    <dt className="text-ink-faint text-xs">File location</dt>
                    <dd className="font-mono text-ink break-all">{info.host}</dd>
                  </div>
                </div>
              )}
              {!isMysql && (
                <div className="flex items-start gap-3">
                  <HardDrive className="h-4 w-4 text-ink-faint mt-0.5 shrink-0" />
                  <div>
                    <dt className="text-ink-faint text-xs">Size on disk</dt>
                    <dd className="text-ink">{formatBytes(info.sizeBytes)}</dd>
                  </div>
                </div>
              )}
              {!isMysql && (
                <div className="flex items-start gap-3">
                  <Clock className="h-4 w-4 text-ink-faint mt-0.5 shrink-0" />
                  <div>
                    <dt className="text-ink-faint text-xs">Last write</dt>
                    <dd className="text-ink">{formatDate(info.lastModified)}</dd>
                  </div>
                </div>
              )}
            </dl>
            <p className="text-xs text-ink-faint mt-5 pt-4 border-t border-line">
              {isMysql ? (
                <>
                  Both this admin backend and the doctor backend connect to the same MySQL <code className="font-mono">vetcare</code> database
                  (see <code className="font-mono">database/schema.sql</code>), which is how a new doctor registration shows up here instantly.
                  Set <code className="font-mono">DB_DRIVER=json</code> in each backend's <code className="font-mono">.env</code> to fall back to
                  the zero-setup embedded file store instead.
                </>
              ) : (
                <>
                  Both backends read and write this same file, which is how a new doctor registration shows up here instantly.
                  Set <code className="font-mono">DB_DRIVER=mysql</code> (the default) and run{' '}
                  <code className="font-mono">database/schema.sql</code> against MySQL to switch to a real <code className="font-mono">vetcare</code> database —
                  every route calls only <code className="font-mono">readDB()</code> / <code className="font-mono">writeDB()</code>, so nothing else needs to change.
                </>
              )}
            </p>
          </div>
        </>
      )}
    </div>
  )
}
