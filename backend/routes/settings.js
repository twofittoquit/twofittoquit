import express from 'express'
import { db } from '../config/firebase.js'
import { adminMiddleware } from '../middleware/adminMiddleware.js'
import { getSettings, SETTINGS_DOC } from '../utils/settings.js'
import { runServiceChecks } from '../utils/serviceStatus.js'

const router = express.Router()

router.get('/', async (req, res) => {
  try {
    const settings = await getSettings()
    res.json({ success: true, settings })
  } catch (err) {
    console.error('Get settings error:', err)
    res.status(500).json({ error: 'Failed to load settings' })
  }
})

router.get('/status', adminMiddleware, async (req, res) => {
  try {
    const result = await runServiceChecks()
    res.json({ success: true, ...result })
  } catch (err) {
    console.error('Service status error:', err)
    res.status(500).json({ error: 'Failed to check services' })
  }
})

router.post('/', adminMiddleware, async (req, res) => {
  try {
    const allowed = [
      'courseName', 'coursePrice', 'courseOriginalPrice',
      'whatsappGroupLink', 'whatsappNumber', 'accessDays',
      'instagramUrl', 'youtubeUrl', 'email', 'heroVideoUrl', 'refundDays',
    ]
    const numeric = ['coursePrice', 'courseOriginalPrice', 'accessDays', 'refundDays']
    const data = {}
    allowed.forEach(k => {
      if (req.body[k] === undefined) return
      data[k] = numeric.includes(k) ? Number(req.body[k]) : req.body[k]
    })
    data.updatedAt = new Date().toISOString()
    await db.doc(SETTINGS_DOC).set(data, { merge: true })
    res.json({ success: true })
  } catch (err) {
    console.error('Save settings error:', err)
    res.status(500).json({ error: 'Failed to save settings' })
  }
})

export default router
