import { db, auth } from '../config/firebase.js'

const TIMEOUT_MS = 7000

const timedFetch = async (url, options = {}) => {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
  try {
    return await fetch(url, { ...options, signal: controller.signal })
  } finally {
    clearTimeout(timer)
  }
}

const short = (err) => {
  if (err?.name === 'AbortError') return 'Timed out'
  return String(err?.code || err?.message || 'Unknown error').slice(0, 120)
}

const item = (key, name, status, message) => ({ key, name, status, message })

const checkBackend = async () => {
  const mins = Math.round(process.uptime() / 60)
  const up = mins >= 120 ? `${Math.round(mins / 60)} h` : `${mins} min`
  return item('backend', 'Backend (Render)', 'ok', `Running in ${process.env.NODE_ENV || 'development'} mode, up for ${up}`)
}

const checkFirebase = async () => {
  if (!db || !auth) return item('firebase', 'Firebase', 'error', 'Credentials are missing on the server')
  try {
    await db.collection('config').doc('settings').get()
    await auth.listUsers(1)
    return item('firebase', 'Firebase', 'ok', `Firestore and Auth connected (${process.env.FIREBASE_PROJECT_ID})`)
  } catch (err) {
    return item('firebase', 'Firebase', 'error', `Connection failed: ${short(err)}`)
  }
}

const checkRazorpay = async () => {
  const id = process.env.RAZORPAY_KEY_ID
  const secret = process.env.RAZORPAY_KEY_SECRET
  if (!id || !secret) return item('razorpay', 'Razorpay', 'missing', 'Key ID or Key Secret is not set')
  try {
    const res = await timedFetch('https://api.razorpay.com/v1/payments?count=1', {
      headers: { Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString('base64')}` },
    })
    if (res.status === 401) return item('razorpay', 'Razorpay', 'error', 'Razorpay rejected the keys')
    if (!res.ok) return item('razorpay', 'Razorpay', 'error', `Razorpay returned status ${res.status}`)
  } catch (err) {
    return item('razorpay', 'Razorpay', 'error', `Could not reach Razorpay: ${short(err)}`)
  }
  const live = id.startsWith('rzp_live_')
  if (!live) return item('razorpay', 'Razorpay', 'warn', 'Keys work, but they are test keys. Switch to live keys before launch')
  if (!process.env.RAZORPAY_WEBHOOK_SECRET) return item('razorpay', 'Razorpay', 'warn', 'Live keys work, but the webhook secret is not set')
  return item('razorpay', 'Razorpay', 'ok', 'Live keys work and the webhook secret is set')
}

const checkResend = async () => {
  const key = process.env.RESEND_API_KEY
  if (!key) return item('resend', 'Resend (Email)', 'missing', 'API key is not set. Emails will not be sent')
  const from = process.env.EMAIL_FROM || ''
  const match = from.match(/@([^>\s]+)/)
  const domain = match ? match[1].toLowerCase() : ''
  if (!domain || domain === 'resend.dev') {
    return item('resend', 'Resend (Email)', 'warn', 'Using the Resend test sender. Set EMAIL_FROM with your own domain')
  }
  try {
    const res = await timedFetch('https://api.resend.com/domains', { headers: { Authorization: `Bearer ${key}` } })
    if (res.status === 401 || res.status === 403) {
      const body = await res.json().catch(() => ({}))
      if (body?.name === 'restricted_api_key') {
        return item('resend', 'Resend (Email)', 'ok', `Key is valid (send-only), sending from ${domain}. Domain status cannot be read with this key`)
      }
      return item('resend', 'Resend (Email)', 'error', 'Resend rejected the API key')
    }
    if (!res.ok) return item('resend', 'Resend (Email)', 'error', `Resend returned status ${res.status}`)
    const body = await res.json()
    const found = (body.data || []).find(d => String(d.name).toLowerCase() === domain)
    if (!found) return item('resend', 'Resend (Email)', 'warn', `Domain ${domain} is not added in Resend`)
    if (found.status !== 'verified') return item('resend', 'Resend (Email)', 'warn', `Domain ${domain} is ${found.status}, not verified yet`)
    return item('resend', 'Resend (Email)', 'ok', `Domain ${domain} is verified, sending from ${from.replace(/.*</, '').replace('>', '')}`)
  } catch (err) {
    return item('resend', 'Resend (Email)', 'error', `Could not reach Resend: ${short(err)}`)
  }
}

const checkBunny = async () => {
  const lib = process.env.BUNNY_LIBRARY_ID
  const key = process.env.BUNNY_STREAM_API_KEY
  if (!lib || !key) return item('bunny', 'Bunny Stream (Video)', 'missing', 'Library ID or API key is not set')
  try {
    const res = await timedFetch(`https://video.bunnycdn.com/library/${lib}/videos?page=1&itemsPerPage=1`, { headers: { AccessKey: key } })
    if (res.status === 401 || res.status === 403) return item('bunny', 'Bunny Stream (Video)', 'error', 'Bunny rejected the API key')
    if (res.status === 404) return item('bunny', 'Bunny Stream (Video)', 'error', 'Library ID was not found')
    if (!res.ok) return item('bunny', 'Bunny Stream (Video)', 'error', `Bunny returned status ${res.status}`)
    const body = await res.json()
    const n = body.totalItems ?? 0
    return item('bunny', 'Bunny Stream (Video)', 'ok', `Library connected, ${n} video${n === 1 ? '' : 's'}`)
  } catch (err) {
    return item('bunny', 'Bunny Stream (Video)', 'error', `Could not reach Bunny: ${short(err)}`)
  }
}

const checkUrls = async () => {
  const names = { CLIENT_URL: 'Website', DASHBOARD_URL: 'Dashboard', ADMIN_URL: 'Admin' }
  const bad = []
  for (const [env, label] of Object.entries(names)) {
    const v = process.env[env] || ''
    if (!v) bad.push(`${label} not set`)
    else if (/localhost|127\.0\.0\.1/.test(v)) bad.push(`${label} still points to localhost`)
    else if (!v.startsWith('https://')) bad.push(`${label} is not https`)
    else if (v.endsWith('/')) bad.push(`${label} ends with a slash`)
  }
  if (bad.length) return item('urls', 'Site URLs (CORS and email links)', 'warn', bad.join(', '))
  return item('urls', 'Site URLs (CORS and email links)', 'ok', `${process.env.CLIENT_URL}, ${process.env.DASHBOARD_URL}, ${process.env.ADMIN_URL}`)
}

export const runServiceChecks = async () => {
  const items = await Promise.all([checkBackend(), checkFirebase(), checkRazorpay(), checkResend(), checkBunny(), checkUrls()])
  return { checkedAt: new Date().toISOString(), items }
}
