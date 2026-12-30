import express from 'express'
import { db } from '../config/firebase.js'
import { adminMiddleware } from '../middleware/adminMiddleware.js'
import { buildAnalytics } from '../utils/analytics.js'

const router = express.Router()

router.get('/analytics', adminMiddleware, async (req, res) => {
  try {
    const range = ['today', '7', '30', 'all'].includes(req.query.range) ? req.query.range : '30'
    const [users, leads, payments, visits, course] = await Promise.all([
      db.collection('users').get(),
      db.collection('leads').get(),
      db.collection('payments').get(),
      db.collection('visits').get(),
      db.collection('courses').where('published', '==', true).limit(1).get(),
    ])
    const result = buildAnalytics({
      users: users.docs.map(d => d.data()),
      leads: leads.docs.map(d => d.data()),
      payments: payments.docs.map(d => ({ id: d.id, ...d.data() })),
      visits: visits.docs.map(d => ({ id: d.id, ...d.data() })),
      course: course.empty ? null : course.docs[0].data(),
      range,
    })
    res.json({ success: true, ...result })
  } catch (err) {
    console.error('Analytics error:', err)
    res.status(500).json({ error: 'Failed to build analytics' })
  }
})

export default router
