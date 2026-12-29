import express from 'express'
import crypto from 'crypto'
import { adminMiddleware } from '../middleware/adminMiddleware.js'

const router = express.Router()

router.post('/bunny-video', adminMiddleware, async (req, res) => {
  try {
    const libraryId = process.env.BUNNY_LIBRARY_ID
    const apiKey = process.env.BUNNY_STREAM_API_KEY
    if (!libraryId || !apiKey) {
      return res.status(500).json({ error: 'Bunny.net is not configured on the server' })
    }

    const title = (req.body.title || 'Untitled').toString().slice(0, 200)
    const createRes = await fetch(`https://video.bunnycdn.com/library/${libraryId}/videos`, {
      method: 'POST',
      headers: { AccessKey: apiKey, 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ title }),
    })
    const video = await createRes.json()
    if (!createRes.ok || !video.guid) {
      console.error('Bunny create video failed:', video)
      return res.status(502).json({ error: 'Could not create video on Bunny' })
    }

    const expire = Math.floor(Date.now() / 1000) + 60 * 60 * 6
    const signature = crypto
      .createHash('sha256')
      .update(libraryId + apiKey + expire + video.guid)
      .digest('hex')

    res.json({
      success: true,
      videoId: video.guid,
      libraryId,
      expire,
      signature,
      tusEndpoint: 'https://video.bunnycdn.com/tusupload',
    })
  } catch (err) {
    console.error('Bunny video error:', err)
    res.status(500).json({ error: 'Failed to prepare upload' })
  }
})

router.delete('/bunny-video/:videoId', adminMiddleware, async (req, res) => {
  try {
    const libraryId = process.env.BUNNY_LIBRARY_ID
    const apiKey = process.env.BUNNY_STREAM_API_KEY
    if (!libraryId || !apiKey) return res.status(500).json({ error: 'Bunny.net is not configured' })
    await fetch(`https://video.bunnycdn.com/library/${libraryId}/videos/${encodeURIComponent(req.params.videoId)}`, {
      method: 'DELETE',
      headers: { AccessKey: apiKey },
    })
    res.json({ success: true })
  } catch (err) {
    console.error('Bunny delete error:', err)
    res.status(500).json({ error: 'Failed to delete video' })
  }
})

export default router
