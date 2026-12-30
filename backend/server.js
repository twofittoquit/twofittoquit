import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'

import paymentRoutes from './routes/payment.js'
import authRoutes from './routes/auth.js'
import emailRoutes from './routes/email.js'
import videoRoutes from './routes/video.js'
import uploadRoutes from './routes/upload.js'
import statsRoutes from './routes/stats.js'
import settingsRoutes from './routes/settings.js'
import trackRoutes from './routes/track.js'
import leadsRoutes from './routes/leads.js'
import { rateLimit } from './middleware/rateLimit.js'
import coursesRoutes from './routes/courses.js'
import studentsRoutes from './routes/students.js'

dotenv.config()

const app = express()
app.set('trust proxy', 1)
const PORT = process.env.PORT || 5000

const allowedOrigins = [
  process.env.CLIENT_URL,
  process.env.DASHBOARD_URL,
  process.env.ADMIN_URL,
  'http://localhost:5173',
  'http://localhost:5174',
  'http://localhost:5175',
].filter(Boolean)

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true)
    } else {
      callback(new Error('Not allowed by CORS'))
    }
  },
  credentials: true,
}))

// Raw body for Razorpay webhook signature verification
app.use('/api/payment/webhook', express.raw({ type: 'application/json' }))

// JSON for all other routes
app.use(express.json({ limit: '100kb' }))

const apiLimit = rateLimit({ windowMs: 15 * 60 * 1000, max: 600 })
app.use('/api', (req, res, next) => (req.path === '/payment/webhook' ? next() : apiLimit(req, res, next)))

// ── Routes ────────────────────────────────────────────
app.use('/api/payment', paymentRoutes)
app.use('/api/auth', authRoutes)
app.use('/api/email', emailRoutes)
app.use('/api/video', videoRoutes)
app.use('/api/upload', uploadRoutes)
app.use('/api/stats', statsRoutes)
app.use('/api/settings', settingsRoutes)
app.use('/api/track', trackRoutes)
app.use('/api/leads', leadsRoutes)
app.use('/api/courses', coursesRoutes)
app.use('/api/students', studentsRoutes)

// ── Health check ──────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// ── 404 ───────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' })
})

// ── Error handler ─────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('Server error:', err)
  res.status(500).json({ error: 'Internal server error' })
})

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})

export default app
