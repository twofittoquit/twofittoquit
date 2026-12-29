import express from 'express'
import { db } from '../config/firebase.js'
import { adminMiddleware } from '../middleware/adminMiddleware.js'

const router = express.Router()

router.get('/', adminMiddleware, async (req, res) => {
  try {
    const snap = await db.collection('leads')
      .orderBy('createdAt', 'desc')
      .limit(500)
      .get()
    const leads = snap.docs.map(d => ({ id: d.id, ...d.data() }))
    res.json({ success: true, leads })
  } catch (err) {
    console.error('Leads fetch error:', err)
    res.status(500).json({ error: err.message })
  }
})

export default router
