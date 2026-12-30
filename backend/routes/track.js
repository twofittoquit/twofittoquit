import express from 'express'
import { admin, db } from '../config/firebase.js'
import { rateLimit } from '../middleware/rateLimit.js'
import { cleanAttribution } from '../utils/attribution.js'
import { sourceKey } from '../utils/analytics.js'

const router = express.Router()

const visitLimit = rateLimit({ windowMs: 10 * 60 * 1000, max: 30, message: 'Too many requests.' })
const istDay = () => new Date(Date.now() + 19800000).toISOString().slice(0, 10)

router.post('/visit', visitLimit, async (req, res) => {
  try {
    const { source } = cleanAttribution(req.body)
    const inc = admin.firestore.FieldValue.increment(1)
    await db.collection('visits').doc(istDay()).set({
      total: inc,
      sources: { [sourceKey(source)]: inc },
    }, { merge: true })
    res.json({ success: true })
  } catch (err) {
    console.error('Track visit error:', err.message)
    res.status(500).json({ success: false })
  }
})

export default router
