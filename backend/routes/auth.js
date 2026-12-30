import express from 'express'
import crypto from 'crypto'
import { auth, db } from '../config/firebase.js'
import { adminMiddleware } from '../middleware/adminMiddleware.js'
import { getAccessDays } from '../utils/settings.js'
import { validateLead } from '../utils/validate.js'

const generatePassword = () => {
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789@#$!'
  const bytes = crypto.randomBytes(12)
  return Array.from(bytes)
    .map(b => chars[b % chars.length])
    .join('')
}

const router = express.Router()

// Verify Firebase ID token — used by dashboard
router.post('/verify', async (req, res) => {
  try {
    const { idToken } = req.body
    const decoded = await auth.verifyIdToken(idToken)
    const user = await db.collection('users').doc(decoded.uid).get()

    if (!user.exists) {
      return res.status(404).json({ error: 'User not found' })
    }

    res.json({ success: true, user: { uid: decoded.uid, ...user.data() } })
  } catch (err) {
    res.status(401).json({ error: 'Invalid token' })
  }
})

// Delete user from Firebase Auth
router.delete('/user/:uid', adminMiddleware, async (req, res) => {
  try {
    const { uid } = req.params
    await auth.deleteUser(uid)
    res.json({ success: true })
  } catch (err) {
    console.error('Delete user error:', err)
    res.status(500).json({ error: 'Failed to delete user' })
  }
})

// Add student manually by admin
router.post('/add-student', adminMiddleware, async (req, res) => {
  try {
    const lead = await validateLead(req.body)
    if (!lead.ok) return res.status(400).json({ error: lead.error, field: lead.field })
    const { name, email, phone } = lead.value
    const accessDays = Number(req.body.accessDays) > 0 ? Number(req.body.accessDays) : await getAccessDays()

    // Generate password
    const tempPassword = generatePassword()

    // Create Firebase Auth user
    let userRecord
    try {
      userRecord = await auth.createUser({
        email,
        password: tempPassword,
        displayName: name,
      })
    } catch (e) {
      if (e.code === 'auth/email-already-exists') {
        return res.status(400).json({ error: 'Student already exists' })
      }
      throw e
    }

    // Get published course
    const courseSnap = await db.collection('courses')
      .where('published', '==', true)
      .limit(1)
      .get()
    const courseId = courseSnap.empty ? '' : courseSnap.docs[0].id

    // Access expiry
    const accessExpiresAt = new Date()
    accessExpiresAt.setDate(accessExpiresAt.getDate() + accessDays)

    // Firestore
    await db.collection('users').doc(userRecord.uid).set({
      name,
      email,
      phone,
      hasAccess: true,
      enrolledCourseId: courseId,
      completedChapters: [],
      progress: 0,
      watchTimeMinutes: 0,
      createdAt: new Date().toISOString(),
      accessExpiresAt: accessExpiresAt.toISOString(),
      paymentAmount: 0,
      addedManually: true,
    })

    let emailSent = true
    try {
      const { sendWelcomeEmail } = await import('../utils/sendEmail.js')
      await sendWelcomeEmail({
        to: email,
        name,
        email,
        password: tempPassword,
        loginUrl: process.env.DASHBOARD_URL || 'http://localhost:5174',
        accessUntil: accessExpiresAt.toISOString(),
      })
    } catch (mailErr) {
      console.error('Welcome email error:', mailErr.message)
      emailSent = false
    }

    res.json({ success: true, uid: userRecord.uid, password: tempPassword, emailSent })
  } catch (err) {
    console.error('Add student error:', err)
    res.status(500).json({ error: err.message })
  }
})

router.get('/admin-check', adminMiddleware, async (req, res) => {
  const snap = await db.collection('admins').doc(req.admin.uid).get()
  res.json({ success: true, admin: { uid: req.admin.uid, email: req.admin.email, ...snap.data() } })
})

// GET /api/auth/me — fetch user data server side
router.get('/me', async (req, res) => {
  try {
    const token = req.headers.authorization?.split('Bearer ')[1]
    if (!token) return res.status(401).json({ error: 'No token' })
    const decoded = await auth.verifyIdToken(token)
    const userSnap = await db.collection('users').doc(decoded.uid).get()
    if (!userSnap.exists) return res.status(404).json({ error: 'User not found' })
    const data = userSnap.data()

    if (data.accessExpiresAt && new Date(data.accessExpiresAt) < new Date() && data.hasAccess !== false) {
      await db.collection('users').doc(decoded.uid).update({ hasAccess: false })
      data.hasAccess = false
    }

    res.json({ success: true, user: { uid: decoded.uid, ...data } })
  } catch {
    res.status(401).json({ error: 'Unauthorized' })
  }
})

// POST /api/auth/session — save session ID
router.post('/session', async (req, res) => {
  try {
    const token = req.headers.authorization?.split('Bearer ')[1]
    if (!token) return res.status(401).json({ error: 'No token' })
    const decoded = await auth.verifyIdToken(token)
    const { sessionId } = req.body
    await db.collection('users').doc(decoded.uid).set(
      { activeSessionId: sessionId, lastLogin: new Date().toISOString() },
      { merge: true }
    )
    res.json({ success: true })
  } catch {
    res.status(401).json({ error: 'Unauthorized' })
  }
})

// DELETE /api/auth/session — clear session on logout
router.delete('/session', async (req, res) => {
  try {
    const token = req.headers.authorization?.split('Bearer ')[1]
    if (!token) return res.status(401).json({ error: 'No token' })
    const decoded = await auth.verifyIdToken(token)
    await db.collection('users').doc(decoded.uid).set(
      { activeSessionId: null },
      { merge: true }
    )
    res.json({ success: true })
  } catch {
    res.status(401).json({ error: 'Unauthorized' })
  }
})

// POST /api/auth/progress — mark video complete
router.post('/progress', async (req, res) => {
  try {
    const token = req.headers.authorization?.split('Bearer ')[1]
    if (!token) return res.status(401).json({ error: 'No token' })
    const decoded = await auth.verifyIdToken(token)
    const { completedKey, totalVideos } = req.body

    const userRef = db.collection('users').doc(decoded.uid)
    const userSnap = await userRef.get()
    if (!userSnap.exists) return res.status(404).json({ error: 'User not found' })

    const userData = userSnap.data()
    if (!userData.hasAccess) return res.status(403).json({ error: 'No access' })

    const existingCompleted = userData.completedChapters || []
    if (!existingCompleted.includes(completedKey)) {
      const completedSet = new Set(existingCompleted)
      completedSet.add(completedKey)
      const completed = Array.from(completedSet)
      const progress = totalVideos > 0
        ? Math.min(Math.round((completed.length / totalVideos) * 100), 100)
        : 0
      await userRef.update({ completedChapters: completed, progress })
    }

    res.json({ success: true })
  } catch {
    res.status(401).json({ error: 'Unauthorized' })
  }
})

export default router
