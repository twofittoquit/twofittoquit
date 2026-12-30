const IST = 19800000
const DAY = 86400000

export const sourceKey = (s) => String(s || 'direct').toLowerCase().replace(/[^a-z0-9]/g, '_').replace(/_+/g, '_').slice(0, 40) || 'direct'

const istKey = (d) => new Date(new Date(d).getTime() + IST).toISOString().slice(0, 10)
const addDays = (key, n) => new Date(Date.parse(`${key}T00:00:00Z`) + n * DAY).toISOString().slice(0, 10)
const diffDays = (a, b) => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / DAY)
const weekKey = (key) => addDays(key, -((new Date(`${key}T00:00:00Z`).getUTCDay() + 6) % 7))
const lc = (v) => String(v || '').trim().toLowerCase()
const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0)
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const dayLabel = (key) => `${Number(key.slice(8, 10))} ${MONTHS[Number(key.slice(5, 7)) - 1]}`
const monthOf = (key) => key.slice(0, 7)
const prevMonth = (m) => {
  const y = Number(m.slice(0, 4))
  const mo = Number(m.slice(5, 7))
  return mo === 1 ? `${y - 1}-12` : `${y}-${String(mo - 1).padStart(2, '0')}`
}

const inRange = (key, from, to) => key >= from && key <= to

function windowTotals({ payments, leads, visits, from, to }) {
  const pay = payments.filter(p => inRange(p.day, from, to))
  const revenue = pay.reduce((s, p) => s + p.amount, 0)
  const paidEmails = new Set(pay.map(p => p.email))
  const leadEmails = new Set(leads.filter(l => inRange(l.day, from, to)).map(l => l.email))
  const visitCount = visits.filter(v => inRange(v.day, from, to)).reduce((s, v) => s + v.total, 0)
  return { revenue, orders: pay.length, paid: paidEmails.size, leads: leadEmails.size, visits: visitCount }
}

export function buildAnalytics({ users, leads: rawLeads, payments: rawPayments, visits: rawVisits, course, range, now = new Date() }) {
  const today = istKey(now)
  const nowMs = now.getTime()

  const userList = users.map(u => ({ ...u, email: lc(u.email) }))
  const userByEmail = new Map(userList.map(u => [u.email, u]))

  const leads = rawLeads
    .filter(l => l.createdAt)
    .map(l => ({ ...l, email: lc(l.email), day: istKey(l.createdAt), source: l.source || 'direct' }))
  const payments = rawPayments
    .filter(p => p.createdAt)
    .map(p => ({ ...p, email: lc(p.email), amount: num(p.amount), day: istKey(p.createdAt) }))
  const visits = rawVisits.map(v => ({ day: v.id, total: num(v.total), sources: v.sources || {} }))

  const names = {}
  const remember = (s) => { if (s) names[sourceKey(s)] = names[sourceKey(s)] || String(s).toLowerCase() }
  leads.forEach(l => remember(l.source))
  userList.forEach(u => remember(u.source))

  const emailSource = new Map()
  leads.forEach(l => { if (!emailSource.has(l.email)) emailSource.set(l.email, sourceKey(l.source)) })
  userList.forEach(u => { if (u.source) emailSource.set(u.email, sourceKey(u.source)) })

  const firstDay = [...leads.map(l => l.day), ...payments.map(p => p.day), ...visits.map(v => v.day)].sort()[0]
  let from
  let days
  if (range === 'today') { from = today; days = 1 }
  else if (range === '7') { from = addDays(today, -6); days = 7 }
  else if (range === '30') { from = addDays(today, -29); days = 30 }
  else { from = firstDay && firstDay < today ? firstDay : today; days = diffDays(from, today) + 1 }
  const to = today

  const cur = windowTotals({ payments, leads, visits, from, to })
  const prev = range === 'all' ? null : windowTotals({ payments, leads, visits, from: addDays(from, -days), to: addDays(from, -1) })

  const weekly = days > 45
  const bucketOf = (key) => (weekly ? weekKey(key) : key)
  const buckets = new Map()
  const startKey = bucketOf(from)
  for (let k = startKey; k <= to; k = addDays(k, weekly ? 7 : 1)) {
    buckets.set(k, { date: k, label: dayLabel(k), revenue: 0, orders: 0, leads: 0, visits: 0 })
  }
  payments.filter(p => inRange(p.day, from, to)).forEach(p => {
    const b = buckets.get(bucketOf(p.day)); if (b) { b.revenue += p.amount; b.orders += 1 }
  })
  const seenLead = new Set()
  leads.filter(l => inRange(l.day, from, to)).forEach(l => {
    const b = buckets.get(bucketOf(l.day)); if (!b) return
    const id = `${b.date}|${l.email}`
    if (!seenLead.has(id)) { seenLead.add(id); b.leads += 1 }
  })
  visits.filter(v => inRange(v.day, from, to)).forEach(v => {
    const b = buckets.get(bucketOf(v.day)); if (b) b.visits += v.total
  })
  const series = [...buckets.values()]

  const thisMonth = monthOf(today)
  const lastMonth = prevMonth(thisMonth)
  const monthSum = (m) => {
    const list = payments.filter(p => monthOf(p.day) === m)
    return { revenue: list.reduce((s, p) => s + p.amount, 0), orders: list.length }
  }
  const months = { thisMonth: monthSum(thisMonth), lastMonth: monthSum(lastMonth), thisLabel: MONTHS[Number(thisMonth.slice(5)) - 1], lastLabel: MONTHS[Number(lastMonth.slice(5)) - 1] }

  const srcMap = new Map()
  const srcRow = (k) => {
    if (!srcMap.has(k)) srcMap.set(k, { key: k, source: names[k] || k.replace(/_/g, ' '), visits: 0, leads: 0, paid: 0, revenue: 0, conversion: 0 })
    return srcMap.get(k)
  }
  visits.filter(v => inRange(v.day, from, to)).forEach(v => {
    Object.entries(v.sources).forEach(([k, n]) => { srcRow(sourceKey(k)).visits += num(n) })
  })
  const leadSeen = new Set()
  leads.filter(l => inRange(l.day, from, to)).forEach(l => {
    const id = l.email
    if (leadSeen.has(id)) return
    leadSeen.add(id)
    srcRow(sourceKey(l.source)).leads += 1
  })
  const paidSeen = new Set()
  payments.filter(p => inRange(p.day, from, to)).forEach(p => {
    const r = srcRow(emailSource.get(p.email) || 'direct')
    r.revenue += p.amount
    if (!paidSeen.has(p.email)) { paidSeen.add(p.email); r.paid += 1 }
  })
  const sources = [...srcMap.values()]
    .map(r => ({ ...r, conversion: r.leads ? Math.min(100, Math.round((r.paid / r.leads) * 100)) : 0 }))
    .sort((a, b) => b.revenue - a.revenue || b.leads - a.leads || b.visits - a.visits)

  const funnel = [
    { key: 'visits', label: 'Visited the site', value: cur.visits },
    { key: 'leads', label: 'Filled the form', value: cur.leads },
    { key: 'paid', label: 'Paid', value: cur.paid },
  ]

  const paidEmailsAll = new Set(payments.map(p => p.email))
  const latestLead = new Map()
  leads.filter(l => inRange(l.day, from, to)).forEach(l => {
    const old = latestLead.get(l.email)
    if (!old || l.createdAt > old.createdAt) latestLead.set(l.email, l)
  })
  const abandonedAll = [...latestLead.values()]
    .filter(l => l.status !== 'paid' && !userByEmail.has(l.email) && !paidEmailsAll.has(l.email))
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
  const abandoned = {
    total: abandonedAll.length,
    items: abandonedAll.slice(0, 100).map(l => ({
      name: l.name || '', email: l.email, phone: l.phone || '',
      source: names[sourceKey(l.source)] || l.source, createdAt: l.createdAt,
      ageHours: Math.max(0, Math.round((nowMs - new Date(l.createdAt).getTime()) / 3600000)),
    })),
  }

  const students = userList.filter(u => u.hasAccess !== false)
  const isExpired = (u) => u.accessExpiresAt && new Date(u.accessExpiresAt).getTime() < nowMs
  const live = students.filter(u => !isExpired(u))

  const bucketDefs = [['0%', 0, 0], ['1-25%', 1, 25], ['26-50%', 26, 50], ['51-75%', 51, 75], ['76-99%', 76, 99], ['100%', 100, 100]]
  const completionBuckets = bucketDefs.map(([label, lo, hi]) => ({
    label,
    count: students.filter(u => { const p = Math.min(100, num(u.progress)); return p >= lo && p <= hi }).length,
  }))
  const avgProgress = students.length ? Math.round(students.reduce((s, u) => s + Math.min(100, num(u.progress)), 0) / students.length) : 0

  const lessons = []
  ;(course?.chapters || []).forEach((ch, ci) => {
    ;(ch.videos || []).forEach((v, vi) => {
      const key = `${ci}_${vi}`
      const done = students.filter(u => Array.isArray(u.completedChapters) && u.completedChapters.includes(key)).length
      lessons.push({
        index: lessons.length + 1, chapter: ch.title || `Chapter ${ci + 1}`, title: v.title || `Lesson ${vi + 1}`,
        completed: done, pct: students.length ? Math.round((done / students.length) * 100) : 0,
      })
    })
  })
  let biggestDrop = null
  for (let i = 1; i < lessons.length; i++) {
    const drop = lessons[i - 1].pct - lessons[i].pct
    if (drop > 0 && (!biggestDrop || drop > biggestDrop.drop)) biggestDrop = { index: lessons[i].index, title: lessons[i].title, drop }
  }

  const inactiveAll = live
    .map(u => {
      const ref = u.lastLogin || u.createdAt
      const daysAgo = ref ? Math.floor((nowMs - new Date(ref).getTime()) / DAY) : 0
      return { name: u.name || '', email: u.email, phone: u.phone || '', daysAgo, neverLoggedIn: !u.lastLogin, progress: Math.min(100, num(u.progress)) }
    })
    .filter(u => u.daysAgo >= 7)
    .sort((a, b) => b.daysAgo - a.daysAgo)
  const inactive = { total: inactiveAll.length, items: inactiveAll.slice(0, 100) }

  const expiringAll = live
    .filter(u => u.accessExpiresAt && new Date(u.accessExpiresAt).getTime() - nowMs <= 7 * DAY)
    .map(u => ({ name: u.name || '', email: u.email, phone: u.phone || '', accessExpiresAt: u.accessExpiresAt, daysLeft: Math.max(0, Math.ceil((new Date(u.accessExpiresAt).getTime() - nowMs) / DAY)), progress: Math.min(100, num(u.progress)) }))
    .sort((a, b) => a.daysLeft - b.daysLeft)
  const expiring = { total: expiringAll.length, items: expiringAll.slice(0, 100) }

  const payList = payments
    .filter(p => inRange(p.day, from, to))
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
    .map(p => {
      const u = userByEmail.get(p.email)
      return { id: p.id, email: p.email, name: u?.name || '', amount: p.amount, createdAt: p.createdAt, hasAccount: Boolean(u) }
    })
  const paymentsOut = { total: payList.length, noAccount: payList.filter(p => !p.hasAccount).length, items: payList.slice(0, 50) }

  const pct = (a, b) => (b ? Math.round(((a - b) / b) * 100) : null)
  return {
    range, from, to, generatedAt: now.toISOString(), weekly,
    summary: {
      revenue: cur.revenue, orders: cur.orders, leads: cur.leads, visits: cur.visits, paid: cur.paid,
      avgOrder: cur.orders ? Math.round(cur.revenue / cur.orders) : 0,
      conversion: cur.leads ? Math.min(100, Math.round((cur.paid / cur.leads) * 100)) : 0,
      visitToLead: cur.visits ? Math.round((cur.leads / cur.visits) * 1000) / 10 : 0,
      change: prev ? { revenue: pct(cur.revenue, prev.revenue), orders: pct(cur.orders, prev.orders), leads: pct(cur.leads, prev.leads), visits: pct(cur.visits, prev.visits) } : null,
    },
    students: { total: userList.length, active: students.length, expired: userList.filter(isExpired).length },
    months, series, funnel, sources, abandoned,
    completion: { buckets: completionBuckets, average: avgProgress, total: students.length },
    lessons: { items: lessons.slice(0, 60), biggestDrop },
    inactive, expiring, payments: paymentsOut,
  }
}
