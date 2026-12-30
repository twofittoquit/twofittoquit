import { useCallback, useEffect, useState } from 'react'
import { IndianRupee, CreditCard, UserPlus, Eye, Target, TrendingUp, ArrowUpRight, ArrowDownRight, RefreshCw, MessageCircle, AlertTriangle } from 'lucide-react'
import { adminFetch } from '../../utils/adminFetch.js'
import GlassIcon from '../../components/GlassIcon/GlassIcon.jsx'
import { AreaChart, Funnel, Donut, Columns, BarList, PALETTE, inr } from '../../components/Charts/Charts.jsx'
import styles from './Analytics.module.css'

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL

const RANGES = [
  { id: 'today', label: 'Today' },
  { id: '7', label: '7 days' },
  { id: '30', label: '30 days' },
  { id: 'all', label: 'All time' },
]

const fmtDate = (iso) => new Date(iso).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
const fmtDay = (iso) => new Date(iso).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', year: 'numeric' })

const waLink = (phone, text) => {
  const d = String(phone || '').replace(/\D/g, '')
  if (d.length < 10) return ''
  const n = d.length === 10 ? `91${d}` : d
  return `https://wa.me/${n}?text=${encodeURIComponent(text)}`
}

const ago = (h) => (h < 1 ? 'Just now' : h < 24 ? `${h}h ago` : `${Math.round(h / 24)}d ago`)

function Change({ value }) {
  if (value === null || value === undefined) return null
  const up = value >= 0
  const Icon = up ? ArrowUpRight : ArrowDownRight
  return (
    <span className={`${styles.change} ${up ? styles.up : styles.down}`}>
      <Icon size={13} />{Math.abs(value)}%
    </span>
  )
}

function Card({ title, sub, action, children, className = '' }) {
  return (
    <section className={`${styles.card} ${className}`}>
      {(title || action) && (
        <div className={styles.cardHead}>
          <div>
            <h3 className={styles.cardTitle}>{title}</h3>
            {sub && <p className={styles.cardSub}>{sub}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  )
}

function Empty({ children }) {
  return <p className={styles.empty}>{children}</p>
}

export default function Analytics() {
  const [range, setRange] = useState('30')
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)
  const [donutBy, setDonutBy] = useState('revenue')

  const load = useCallback(async (r) => {
    setLoading(true)
    setFailed(false)
    try {
      const res = await adminFetch(`${BACKEND_URL}/api/stats/analytics?range=${r}`)
      const json = await res.json()
      if (!json.success) throw new Error('bad response')
      setData(json)
    } catch {
      setFailed(true)
    }
    setLoading(false)
  }, [])

  useEffect(() => { load(range) }, [range, load])

  if (!data && loading) return <div className={styles.state}>Loading analytics...</div>
  if (!data && failed) {
    return (
      <div className={styles.state}>
        <p>Could not load analytics. Make sure the backend is running.</p>
        <button className={styles.retry} onClick={() => load(range)}>Try again</button>
      </div>
    )
  }

  const s = data.summary
  const kpis = [
    { icon: IndianRupee, label: 'Revenue', value: inr(s.revenue), change: s.change?.revenue },
    { icon: CreditCard, label: 'Orders', value: s.orders.toLocaleString('en-IN'), change: s.change?.orders },
    { icon: UserPlus, label: 'Leads', value: s.leads.toLocaleString('en-IN'), change: s.change?.leads },
    { icon: Eye, label: 'Visits', value: s.visits.toLocaleString('en-IN'), change: s.change?.visits },
    { icon: Target, label: 'Lead to paid', value: `${s.conversion}%` },
    { icon: TrendingUp, label: 'Avg order', value: inr(s.avgOrder) },
  ]

  const revenueSeries = data.series.map(b => ({
    label: b.label,
    value: b.revenue,
    extra: `${b.orders} order${b.orders === 1 ? '' : 's'}, ${b.leads} lead${b.leads === 1 ? '' : 's'}`,
  }))

  const m = data.months
  const monthDelta = m.lastMonth.revenue ? Math.round(((m.thisMonth.revenue - m.lastMonth.revenue) / m.lastMonth.revenue) * 100) : null

  const donutSlices = data.sources
    .filter(x => (donutBy === 'revenue' ? x.revenue : x.leads) > 0)
    .map((x, i) => ({ label: x.source, value: donutBy === 'revenue' ? x.revenue : x.leads, color: PALETTE[i % PALETTE.length] }))
  const donutTotal = donutSlices.reduce((a, b) => a + b.value, 0)

  const maxSrcRevenue = Math.max(1, ...data.sources.map(x => x.revenue))
  const hasVisits = s.visits > 0
  const lessons = data.lessons.items
  const drop = data.lessons.biggestDrop

  const followText = (name) => `Hi ${String(name || '').split(' ')[0] || 'there'}, you were checking out the Two Fit to Quit beginner running course. Anything I can help you with before you enroll?`

  return (
    <div className={`${styles.page} ${loading ? styles.dim : ''}`}>
      <div className={styles.header}>
        <div>
          <h2 className={styles.heading}>Analytics</h2>
          <p className={styles.sub}>Updated {new Date(data.generatedAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</p>
        </div>
        <div className={styles.controls}>
          <div className={styles.tabs}>
            {RANGES.map(r => (
              <button key={r.id} className={`${styles.tab} ${range === r.id ? styles.tabOn : ''}`} onClick={() => setRange(r.id)}>{r.label}</button>
            ))}
          </div>
          <button className={styles.refresh} onClick={() => load(range)} disabled={loading}>
            <RefreshCw size={14} className={loading ? styles.spin : ''} /> Refresh
          </button>
        </div>
      </div>

      <div className={styles.kpis}>
        {kpis.map(k => (
          <div key={k.label} className={styles.kpi}>
            <GlassIcon icon={k.icon} size={44} />
            <div className={styles.kpiBody}>
              <span className={styles.kpiLabel}>{k.label}</span>
              <span className={styles.kpiValue}>{k.value}</span>
              <Change value={k.change} />
            </div>
          </div>
        ))}
      </div>

      <div className={styles.row21}>
        <Card title="Revenue" sub={data.weekly ? 'Weekly totals' : 'Daily totals'}>
          <AreaChart
            data={revenueSeries}
            format={inr}
            emptyText="No sales in this period"
          />
        </Card>
        <Card title="Month by month" sub="Independent of the date filter">
          <div className={styles.months}>
            <div className={styles.monthBox}>
              <span className={styles.monthLabel}>{m.thisLabel} (this month)</span>
              <span className={styles.monthValue}>{inr(m.thisMonth.revenue)}</span>
              <span className={styles.monthSub}>{m.thisMonth.orders} order{m.thisMonth.orders === 1 ? '' : 's'}</span>
            </div>
            <div className={styles.monthBox}>
              <span className={styles.monthLabel}>{m.lastLabel} (last month)</span>
              <span className={styles.monthValue}>{inr(m.lastMonth.revenue)}</span>
              <span className={styles.monthSub}>{m.lastMonth.orders} order{m.lastMonth.orders === 1 ? '' : 's'}</span>
            </div>
            <div className={styles.monthDelta}>
              {monthDelta === null ? <span className={styles.muted}>No sales last month to compare</span> : (
                <>
                  <Change value={monthDelta} />
                  <span className={styles.muted}>compared to last month</span>
                </>
              )}
            </div>
          </div>
        </Card>
      </div>

      <div className={styles.row11}>
        <Card title="Sales funnel" sub={hasVisits ? `${s.visitToLead}% of visitors fill the form` : 'Visit counting starts after the latest update goes live'}>
          <Funnel steps={hasVisits ? data.funnel : data.funnel.slice(1)} />
        </Card>
        <Card
          title="Where students came from"
          action={
            <div className={styles.toggle}>
              <button className={donutBy === 'revenue' ? styles.toggleOn : ''} onClick={() => setDonutBy('revenue')}>Revenue</button>
              <button className={donutBy === 'leads' ? styles.toggleOn : ''} onClick={() => setDonutBy('leads')}>Leads</button>
            </div>
          }
        >
          {donutSlices.length ? (
            <Donut
              slices={donutSlices}
              centerValue={donutBy === 'revenue' ? inr(donutTotal) : donutTotal}
              centerLabel={donutBy === 'revenue' ? 'revenue' : 'leads'}
              format={donutBy === 'revenue' ? inr : (v) => v}
            />
          ) : <Empty>No {donutBy === 'revenue' ? 'sales' : 'leads'} in this period yet.</Empty>}
        </Card>
      </div>

      <Card title="Traffic sources" sub="Visits, leads and paid students for each source">
        {data.sources.length ? (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr><th>Source</th><th className={styles.num}>Visits</th><th className={styles.num}>Leads</th><th className={styles.num}>Paid</th><th className={styles.num}>Lead to paid</th><th>Revenue</th></tr>
              </thead>
              <tbody>
                {data.sources.map(r => (
                  <tr key={r.key}>
                    <td className={styles.strong}>{r.source}</td>
                    <td className={styles.num}>{r.visits}</td>
                    <td className={styles.num}>{r.leads}</td>
                    <td className={styles.num}>{r.paid}</td>
                    <td className={styles.num}>{r.leads ? `${r.conversion}%` : '-'}</td>
                    <td>
                      <div className={styles.revCell}>
                        <div className={styles.revTrack}><div className={styles.revFill} style={{ width: `${(r.revenue / maxSrcRevenue) * 100}%` }} /></div>
                        <span>{inr(r.revenue)}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <Empty>No traffic recorded in this period.</Empty>}
      </Card>

      <Card title="Abandoned leads" sub={`${data.abandoned.total} filled the form but did not pay`}>
        {data.abandoned.items.length ? (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead><tr><th>Name</th><th>Phone</th><th>Source</th><th>Filled</th><th /></tr></thead>
              <tbody>
                {data.abandoned.items.map(l => {
                  const link = waLink(l.phone, followText(l.name))
                  return (
                    <tr key={l.email}>
                      <td><span className={styles.strong}>{l.name || '-'}</span><span className={styles.subline}>{l.email}</span></td>
                      <td>{l.phone || '-'}</td>
                      <td className={styles.cap}>{l.source}</td>
                      <td>{ago(l.ageHours)}<span className={styles.subline}>{fmtDate(l.createdAt)}</span></td>
                      <td className={styles.right}>
                        {link && <a href={link} target="_blank" rel="noopener noreferrer" className={styles.waBtn}><MessageCircle size={14} /> WhatsApp</a>}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ) : <Empty>Nobody is waiting. Every lead in this period has enrolled.</Empty>}
      </Card>

      <div className={styles.row11}>
        <Card title="Course completion" sub={`${data.students.active} students with access, average progress ${data.completion.average}%`}>
          {data.completion.total ? <Columns items={data.completion.buckets} highlight={5} /> : <Empty>No students yet.</Empty>}
        </Card>
        <Card title="Lesson by lesson" sub={drop ? `Biggest drop: lesson ${drop.index}, ${drop.title} (${drop.drop} points)` : 'Share of students who finished each lesson'}>
          {lessons.length && data.completion.total ? (
            <BarList
              items={lessons.map(l => ({ key: l.index, label: `${l.index}. ${l.title}`, value: l.pct, hot: drop && drop.index === l.index, note: l.chapter }))}
            />
          ) : <Empty>Lesson data appears once the course has videos and students.</Empty>}
        </Card>
      </div>

      <div className={styles.row11}>
        <Card title="Inactive students" sub={`${data.inactive.total} with no login for 7 days or more`}>
          {data.inactive.items.length ? (
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead><tr><th>Student</th><th className={styles.num}>Progress</th><th>Last seen</th><th /></tr></thead>
                <tbody>
                  {data.inactive.items.map(u => {
                    const link = waLink(u.phone, `Hi ${String(u.name || '').split(' ')[0] || 'there'}, we have not seen you in the course for a while. Your lessons are waiting, and I am here if you need any help getting started again.`)
                    return (
                      <tr key={u.email}>
                        <td><span className={styles.strong}>{u.name || '-'}</span><span className={styles.subline}>{u.email}</span></td>
                        <td className={styles.num}>{u.progress}%</td>
                        <td>{u.neverLoggedIn ? 'Never logged in' : `${u.daysAgo} days ago`}</td>
                        <td className={styles.right}>{link && <a href={link} target="_blank" rel="noopener noreferrer" className={styles.waBtn}><MessageCircle size={14} /></a>}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          ) : <Empty>Everyone has logged in within the last 7 days.</Empty>}
        </Card>
        <Card title="Access ending soon" sub={`${data.expiring.total} expiring in the next 7 days`}>
          {data.expiring.items.length ? (
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead><tr><th>Student</th><th className={styles.num}>Progress</th><th>Ends</th><th /></tr></thead>
                <tbody>
                  {data.expiring.items.map(u => {
                    const link = waLink(u.phone, `Hi ${String(u.name || '').split(' ')[0] || 'there'}, your Two Fit to Quit course access ends in ${u.daysLeft} day${u.daysLeft === 1 ? '' : 's'}. Let me know if you would like more time to finish.`)
                    return (
                      <tr key={u.email}>
                        <td><span className={styles.strong}>{u.name || '-'}</span><span className={styles.subline}>{u.email}</span></td>
                        <td className={styles.num}>{u.progress}%</td>
                        <td>{u.daysLeft === 0 ? 'Today' : `In ${u.daysLeft} day${u.daysLeft === 1 ? '' : 's'}`}<span className={styles.subline}>{fmtDay(u.accessExpiresAt)}</span></td>
                        <td className={styles.right}>{link && <a href={link} target="_blank" rel="noopener noreferrer" className={styles.waBtn}><MessageCircle size={14} /></a>}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          ) : <Empty>No access is ending in the next 7 days.</Empty>}
        </Card>
      </div>

      <Card title="Payments" sub={`${data.payments.total} in this period`}>
        {data.payments.noAccount > 0 && (
          <div className={styles.alert}>
            <AlertTriangle size={16} />
            <span>{data.payments.noAccount} payment{data.payments.noAccount === 1 ? '' : 's'} received but no student account found. Check the backend logs and add the student manually.</span>
          </div>
        )}
        {data.payments.items.length ? (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead><tr><th>Payment</th><th>Student</th><th className={styles.num}>Amount</th><th>Date</th><th>Account</th></tr></thead>
              <tbody>
                {data.payments.items.map(p => (
                  <tr key={p.id}>
                    <td className={styles.mono}>{p.id}</td>
                    <td><span className={styles.strong}>{p.name || '-'}</span><span className={styles.subline}>{p.email}</span></td>
                    <td className={styles.num}>{inr(p.amount)}</td>
                    <td>{fmtDate(p.createdAt)}</td>
                    <td><span className={`${styles.pill} ${p.hasAccount ? styles.ok : styles.bad}`}>{p.hasAccount ? 'Created' : 'Missing'}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <Empty>No payments in this period.</Empty>}
      </Card>
    </div>
  )
}
