import express from 'express'
import { db } from '../config/firebase.js'
import { authMiddleware } from '../middleware/authMiddleware.js'

const router = express.Router()

router.get('/bunny-url/:videoId', authMiddleware, async (req, res) => {
  try {
    const userSnap = await db.collection('users').doc(req.user.uid).get()
    if (!userSnap.exists) return res.status(403).json({ error: 'User not found' })
    const userData = userSnap.data()
    if (userData.hasAccess === false) return res.status(403).json({ error: 'No course access' })
    if (userData.accessExpiresAt && new Date(userData.accessExpiresAt) < new Date()) {
      return res.status(403).json({ error: 'Access expired' })
    }

    const libraryId = process.env.BUNNY_LIBRARY_ID
    if (!libraryId) return res.status(500).json({ error: 'Video library is not configured' })

    const videoId = encodeURIComponent(req.params.videoId)
    const iframeUrl = `https://iframe.mediadelivery.net/embed/${libraryId}/${videoId}?autoplay=false&preload=true&responsive=true`

    res.json({
      success: true,
      iframeUrl,
      studentName: userData.name || 'Student',
      studentEmail: userData.email || '',
    })
  } catch (err) {
    console.error('Bunny URL error:', err)
    res.status(500).json({ error: 'Failed to get video URL' })
  }
})

export default router
