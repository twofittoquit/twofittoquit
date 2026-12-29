export function rateLimit({ windowMs, max, message = 'Too many requests. Please try again later.', keyFn }) {
  const hits = new Map()

  setInterval(() => {
    const now = Date.now()
    for (const [key, entry] of hits) {
      if (entry.reset <= now) hits.delete(key)
    }
  }, Math.max(windowMs, 60000)).unref()

  return (req, res, next) => {
    const base = req.ip || req.socket?.remoteAddress || 'unknown'
    const key = keyFn ? `${base}|${keyFn(req)}` : base
    const now = Date.now()
    let entry = hits.get(key)
    if (!entry || entry.reset <= now) {
      entry = { count: 0, reset: now + windowMs }
      hits.set(key, entry)
    }
    entry.count += 1

    res.setHeader('RateLimit-Limit', String(max))
    res.setHeader('RateLimit-Remaining', String(Math.max(max - entry.count, 0)))

    if (entry.count > max) {
      const retryAfter = Math.ceil((entry.reset - now) / 1000)
      res.setHeader('Retry-After', String(retryAfter))
      return res.status(429).json({ success: false, error: message, retryAfter })
    }
    next()
  }
}
