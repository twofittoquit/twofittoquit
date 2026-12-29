import { useEffect, useState } from 'react'
import { adminFetch } from '../../utils/adminFetch.js'
import styles from './Analytics.module.css'

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL

export default function Analytics() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [lastUpdated, setLastUpdated] = useState(null)

  useEffect(() => { fetchStats() }, [])

  const fetchStats = async () => {
    setLoading(true)
    try {
      const res = await adminFetch(`${BACKEND_URL}/api/stats/usage`)
      const data = await res.json()
      if (data.success) {
        setStats(data)
        setLastUpdated(new Date().toLocaleTimeString('en-IN'))
      }
    } catch (err) {
      console.error('Stats fetch error:', err)
    }
    setLoading(false)
  }

  if (loading) return <div className={styles.loading}>Loading stats...</div>
  if (!stats) return <div className={styles.loading}>Failed to load stats. Make sure backend is running.</div>

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h2 className={styles.heading}>System Analytics</h2>
          <p className={styles.sub}>Last updated: {lastUpdated}</p>
        </div>
        <button className={styles.refreshBtn} onClick={fetchStats}>↻ Refresh</button>
      </div>

      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Students</h3>
        <div className={styles.grid4}>
          {[
            { label: 'Total Students', value: stats.firebase.totalStudents },
            { label: 'Active Students', value: stats.firebase.activeStudents },
            { label: 'Expired Access', value: stats.firebase.expiredStudents },
            { label: 'Total Revenue', value: `₹${stats.firebase.totalRevenue.toLocaleString('en-IN')}` },
          ].map((s, i) => (
            <div key={i} className={styles.statCard}>
              <div className={styles.statValue}>{s.value}</div>
              <div className={styles.statLabel}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Bunny.net Stream</h3>
        <div className={styles.grid4}>
          {stats.bunny?.error ? (
            <div className={styles.statCard}>
              <div className={styles.statValue}>—</div>
              <div className={styles.statLabel}>Not configured yet</div>
            </div>
          ) : (
            <>
              <div className={styles.statCard}>
                <div className={styles.statValue}>{stats.bunny?.videoCount ?? '—'}</div>
                <div className={styles.statLabel}>Total Videos</div>
              </div>
              <div className={styles.statCard}>
                <div className={styles.statValue}>{stats.bunny?.storageUsage ?? '—'} GB</div>
                <div className={styles.statLabel}>Storage Used</div>
              </div>
              <div className={styles.statCard}>
                <div className={styles.statValue}>{stats.bunny?.trafficUsage ?? '—'} GB</div>
                <div className={styles.statLabel}>Traffic Used</div>
              </div>
            </>
          )}
        </div>
      </div>

      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Email (Resend)</h3>
        <div className={styles.grid4}>
          <div className={styles.statCard}>
            <div className={styles.statValue}>3,000</div>
            <div className={styles.statLabel}>Monthly Limit</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statValue}>Check Dashboard</div>
            <div className={styles.statLabel}>
              <a href="https://resend.com/emails" target="_blank" rel="noopener noreferrer" style={{color:'var(--accent)'}}>resend.com →</a>
            </div>
          </div>
        </div>
      </div>

      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Backend (Render)</h3>
        <div className={styles.renderCard}>
          <p>Check manually — Render free tier stats not available via API</p>
          <a href="https://dashboard.render.com" target="_blank" rel="noopener noreferrer" className={styles.renderLink}>
            Open Render Dashboard →
          </a>
        </div>
      </div>
    </div>
  )
}
