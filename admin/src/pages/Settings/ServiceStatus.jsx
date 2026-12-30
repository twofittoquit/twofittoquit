import { useCallback, useEffect, useState } from 'react'
import { Server, Database, CreditCard, Mail, Video, Globe, RefreshCw } from 'lucide-react'
import { adminFetch } from '../../utils/adminFetch.js'
import GlassIcon from '../../components/GlassIcon/GlassIcon.jsx'
import styles from './ServiceStatus.module.css'

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL

const icons = { backend: Server, firebase: Database, razorpay: CreditCard, resend: Mail, bunny: Video, urls: Globe }
const labels = { ok: 'Working', warn: 'Check', error: 'Problem', missing: 'Not set' }

export default function ServiceStatus() {
  const [items, setItems] = useState([])
  const [checkedAt, setCheckedAt] = useState('')
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setFailed(false)
    try {
      const res = await adminFetch(`${BACKEND_URL}/api/settings/status`)
      const data = await res.json()
      if (!data.success) throw new Error('bad response')
      setItems(data.items)
      setCheckedAt(data.checkedAt)
    } catch {
      setFailed(true)
    }
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const problems = items.filter(i => i.status !== 'ok').length
  const summary = failed
    ? 'Could not reach the backend'
    : loading && !items.length
      ? 'Checking services...'
      : problems === 0
        ? 'All services are working'
        : `${problems} ${problems === 1 ? 'service needs' : 'services need'} attention`
  const tone = failed ? 'error' : problems === 0 && items.length ? 'ok' : 'warn'

  return (
    <div className={styles.card}>
      <div className={styles.head}>
        <div>
          <h3 className={styles.title}>Service Status</h3>
          <p className={`${styles.summary} ${styles[tone]}`}>{summary}</p>
        </div>
        <button className={styles.refresh} onClick={load} disabled={loading}>
          <RefreshCw size={14} className={loading ? styles.spin : ''} />
          {loading ? 'Checking' : 'Refresh'}
        </button>
      </div>

      <div className={styles.list}>
        {items.map(i => {
          const Icon = icons[i.key] || Server
          return (
            <div key={i.key} className={styles.row}>
              <GlassIcon icon={Icon} size={42} variant={i.status === 'error' ? 'danger' : undefined} />
              <div className={styles.info}>
                <span className={styles.name}>{i.name}</span>
                <span className={styles.msg}>{i.message}</span>
              </div>
              <span className={`${styles.pill} ${styles[i.status]}`}>{labels[i.status]}</span>
            </div>
          )
        })}
      </div>

      {checkedAt && !failed && (
        <p className={styles.time}>
          Last checked {new Date(checkedAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
        </p>
      )}
    </div>
  )
}
