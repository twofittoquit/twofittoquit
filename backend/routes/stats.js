import express from 'express'
import { db } from '../config/firebase.js'
import { adminMiddleware } from '../middleware/adminMiddleware.js'

const router = express.Router()

router.get('/usage', adminMiddleware, async (req, res) => {
  try {
    const libraryId = process.env.BUNNY_LIBRARY_ID
    const apiKey = process.env.BUNNY_STREAM_API_KEY

    let bunnyStats = null
    try {
      const response = await fetch(
        `https://video.bunnycdn.com/library/${libraryId}`,
        { headers: { AccessKey: apiKey } }
      )
      const data = await response.json()
      bunnyStats = {
        libraryId: data.Id,
        videoCount: data.VideoCount || 0,
        storageUsage: ((data.StorageUsage || 0) / 1024 / 1024 / 1024).toFixed(3),
        trafficUsage: ((data.TrafficUsage || 0) / 1024 / 1024 / 1024).toFixed(3),
      }
    } catch (bunnyErr) {
      console.error('Bunny stats error:', bunnyErr.message)
      bunnyStats = { error: 'Could not fetch Bunny stats' }
    }

    const usersSnap = await db.collection('users').get()
    const users = usersSnap.docs.map(d => d.data())
    const activeUsers = users.filter(u => u.hasAccess !== false).length
    const expiredUsers = users.filter(u => {
      if (!u.accessExpiresAt) return false
      return new Date(u.accessExpiresAt) < new Date()
    }).length
    const totalRevenue = users.reduce((sum, u) => sum + (u.paymentAmount || 0), 0)

    const coursesSnap = await db.collection('courses').get()
    const publishedCourses = coursesSnap.docs.filter(d => d.data().published).length

    res.json({
      success: true,
      bunny: bunnyStats,
      firebase: {
        totalStudents: users.length,
        activeStudents: activeUsers,
        expiredStudents: expiredUsers,
        totalRevenue,
        publishedCourses,
      },
      resend: {
        note: 'Check resend.com/dashboard',
        limit: 3000,
      },
      render: {
        note: 'Check render.com/dashboard',
      },
    })
  } catch (err) {
    console.error('Stats error:', err)
    res.status(500).json({ error: err.message })
  }
})

export default router
