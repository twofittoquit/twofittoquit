import dns from 'dns/promises'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

const TYPO_DOMAINS = {
  'gmial.com': 'gmail.com', 'gmai.com': 'gmail.com', 'gamil.com': 'gmail.com',
  'gmail.co': 'gmail.com', 'gmail.con': 'gmail.com', 'gmaill.com': 'gmail.com',
  'yahho.com': 'yahoo.com', 'yaho.com': 'yahoo.com', 'yahoo.con': 'yahoo.com',
  'hotmial.com': 'hotmail.com', 'outlok.com': 'outlook.com', 'outlook.con': 'outlook.com',
}

const DISPOSABLE = new Set([
  'mailinator.com', 'tempmail.com', 'temp-mail.org', '10minutemail.com', 'guerrillamail.com',
  'yopmail.com', 'trashmail.com', 'sharklasers.com', 'throwawaymail.com', 'getnada.com',
  'maildrop.cc', 'dispostable.com', 'fakeinbox.com', 'mailnesia.com', 'tempmailo.com',
])

const mxCache = new Map()

async function hasMailServer(domain) {
  const cached = mxCache.get(domain)
  if (cached && cached.expires > Date.now()) return cached.ok
  let ok = true
  try {
    const records = await Promise.race([
      dns.resolveMx(domain),
      new Promise((_, reject) => setTimeout(() => reject(Object.assign(new Error('timeout'), { code: 'ETIMEOUT' })), 3000)),
    ])
    ok = records.length > 0
  } catch (err) {
    if (err.code === 'ENOTFOUND' || err.code === 'ENODATA') {
      try {
        const a = await dns.resolve4(domain)
        ok = a.length > 0
      } catch {
        ok = false
      }
    }
  }
  mxCache.set(domain, { ok, expires: Date.now() + 6 * 60 * 60 * 1000 })
  return ok
}

export async function validateEmail(raw) {
  const email = String(raw || '').trim().toLowerCase()
  if (!email || email.length > 254 || !EMAIL_RE.test(email)) {
    return { ok: false, error: 'Enter a valid email address' }
  }
  const [local, domain] = email.split('@')
  if (local.length > 64) return { ok: false, error: 'Enter a valid email address' }
  if (TYPO_DOMAINS[domain]) {
    return { ok: false, error: `Did you mean ${local}@${TYPO_DOMAINS[domain]}?` }
  }
  if (DISPOSABLE.has(domain)) {
    return { ok: false, error: 'Please use a permanent email address, not a temporary one' }
  }
  if (!(await hasMailServer(domain))) {
    return { ok: false, error: 'This email domain cannot receive mail. Please check the spelling' }
  }
  return { ok: true, value: email }
}

export function validatePhone(raw) {
  let digits = String(raw || '').replace(/\D/g, '')
  if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2)
  if (!/^[6-9]\d{9}$/.test(digits)) {
    return { ok: false, error: 'Enter a valid 10-digit mobile number' }
  }
  if (new Set(digits).size <= 2 || '01234567890123456789'.includes(digits) || '98765432109876543210'.includes(digits)) {
    return { ok: false, error: 'Enter your real mobile number' }
  }
  return { ok: true, value: digits }
}

export function validateName(raw) {
  const name = String(raw || '').trim().replace(/\s+/g, ' ')
  if (name.length < 2 || name.length > 80 || !/\p{L}/u.test(name)) {
    return { ok: false, error: 'Enter your full name' }
  }
  return { ok: true, value: name }
}

export async function validateLead({ name, email, phone }) {
  const n = validateName(name)
  if (!n.ok) return { ok: false, field: 'name', error: n.error }
  const e = await validateEmail(email)
  if (!e.ok) return { ok: false, field: 'email', error: e.error }
  const p = validatePhone(phone)
  if (!p.ok) return { ok: false, field: 'phone', error: p.error }
  return { ok: true, value: { name: n.value, email: e.value, phone: p.value } }
}
