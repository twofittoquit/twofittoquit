import { useEffect, useState } from 'react'
import { adminFetch } from '../../utils/adminFetch.js'
import styles from './Leads.module.css'

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL

export default function Leads() {
  const [leads, setLeads] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [sourceFilter, setSourceFilter] = useState('all')

  useEffect(() => { fetchLeads() }, [])

  const fetchLeads = async () => {
    setLoading(true)
    try {
      const res = await adminFetch(`${BACKEND_URL}/api/leads`)
      const data = await res.json()
      if (data.success) setLeads(data.leads)
    } catch (err) {
      console.error('Leads fetch error:', err)
    }
    setLoading(false)
  }

  const srcOf = (l) => l.source || 'unknown'
  const sourceCounts = leads.reduce((m, l) => { const k = srcOf(l); m[k] = (m[k] || 0) + 1; return m }, {})
  const sources = Object.keys(sourceCounts).sort((a, b) => sourceCounts[b] - sourceCounts[a])
  const filtered = leads.filter(l => (filter === 'all' || l.status === filter) && (sourceFilter === 'all' || srcOf(l) === sourceFilter))

  const exportCSV = () => {
    const rows = [
      ['Timestamp', 'Name', 'Email', 'Phone', 'Status', 'Source', 'Medium', 'Campaign'],
      ...filtered.map(l => [l.timestamp, l.name, l.email, l.phone, l.status, srcOf(l), l.medium || '', l.campaign || ''])
    ]
    const csv = rows.map(r => r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `leads-${Date.now()}.csv`
    a.click()
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h2 className={styles.heading}>Leads</h2>
          <p className={styles.sub}>{leads.length} total leads</p>
        </div>
        <div className={styles.actions}>
          <div className={styles.filters}>
            {['all', 'form_filled', 'paid'].map(f => (
              <button key={f} className={`${styles.filterBtn} ${filter === f ? styles.active : ''}`} onClick={() => setFilter(f)}>
                {f === 'all' ? 'All' : f === 'form_filled' ? 'Form Filled' : 'Paid'}
              </button>
            ))}
          </div>
          <button className={styles.exportBtn} onClick={exportCSV}>↓ Export CSV</button>
        </div>
      </div>

      {sources.length > 0 && (
        <div className={styles.sourceBar}>
          <button className={`${styles.sourceChip} ${sourceFilter === 'all' ? styles.active : ''}`} onClick={() => setSourceFilter('all')}>All sources</button>
          {sources.map(k => (
            <button key={k} className={`${styles.sourceChip} ${sourceFilter === k ? styles.active : ''}`} onClick={() => setSourceFilter(k)}>
              {k} <b>{sourceCounts[k]}</b>
            </button>
          ))}
        </div>
      )}

      <div className={styles.table}>
        <div className={styles.tableHeader}>
          <span>Name</span>
          <span>Email</span>
          <span>Phone</span>
          <span>Source</span>
          <span>Status</span>
          <span>Date</span>
        </div>
        {loading ? (
          <div className={styles.empty}>Loading...</div>
        ) : filtered.length === 0 ? (
          <div className={styles.empty}>No leads found.</div>
        ) : filtered.map((lead, i) => (
          <div key={i} className={styles.tableRow}>
            <span className={styles.name}>{lead.name || '—'}</span>
            <span className={styles.email}>{lead.email || '—'}</span>
            <span>{lead.phone || '—'}</span>
            <span className={styles.sourceCell}>{srcOf(lead)}{lead.medium && lead.medium !== 'none' ? <small>{lead.medium}{lead.campaign ? ` · ${lead.campaign}` : ''}</small> : null}</span>
            <span>
              <span className={`${styles.badge} ${lead.status === 'paid' ? styles.paid : styles.formFilled}`}>
                {lead.status === 'paid' ? 'Paid' : 'Form Filled'}
              </span>
            </span>
            <span className={styles.date}>{lead.timestamp || '—'}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
