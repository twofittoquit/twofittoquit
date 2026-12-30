import express from 'express'
import { auth, db } from '../config/firebase.js'
import { adminMiddleware } from '../middleware/adminMiddleware.js'
import { getAccessDays } from '../utils/settings.js'
import { generatePassword } from '../utils/enroll.js'
import { sendWelcomeEmail } from '../utils/sendEmail.js'

const router = express.Router()

router.use(adminMiddleware)

router.get('/', async (req, res) => {
  try {
    const snap = await db.collection('users').get()
    const students = snap.docs.map(d => {
      const { activeSessionId, ...rest } = d.data()
      return { id: d.id, ...rest }
    })
    res.json({ success: true, students })
  } catch (err) {
    console.error('List students error:', err)
    res.status(500).json({ error: 'Failed to load students' })
  }
})

router.patch('/:id/access', async (req, res) => {
  try {
    const { hasAccess } = req.body
    await db.collection('users').doc(req.params.id).update({ hasAccess: !!hasAccess })
    res.json({ success: true })
  } catch (err) {
    console.error('Toggle access error:', err)
    res.status(500).json({ error: 'Failed to update access' })
  }
})

router.post('/:id/extend', async (req, res) => {
  try {
    const ref = db.collection('users').doc(req.params.id)
    const snap = await ref.get()
    if (!snap.exists) return res.status(404).json({ error: 'Student not found' })
    const days = Number(req.body.days) > 0 ? Number(req.body.days) : await getAccessDays()
    const current = snap.data().accessExpiresAt ? new Date(snap.data().accessExpiresAt) : new Date()
    const base = new Date(Math.max(current, new Date()))
    base.setDate(base.getDate() + days)
    await ref.update({ accessExpiresAt: base.toISOString(), hasAccess: true })
    res.json({ success: true, accessExpiresAt: base.toISOString() })
  } catch (err) {
    console.error('Extend access error:', err)
    res.status(500).json({ error: 'Failed to extend access' })
  }
})

router.post('/:id/reset-password', async (req, res) => {
  try {
    const ref = db.collection('users').doc(req.params.id)
    const snap = await ref.get()
    if (!snap.exists) return res.status(404).json({ error: 'Student not found' })
    const student = snap.data()
    const password = generatePassword()
    await auth.updateUser(req.params.id, { password })
    await ref.update({ activeSessionId: null })

    let emailSent = true
    try {
      await sendWelcomeEmail({
        to: student.email,
        name: student.name,
        email: student.email,
        password,
        loginUrl: process.env.DASHBOARD_URL || 'http://localhost:5174',
        accessUntil: student.accessExpiresAt,
        kind: 'reset',
      })
    } catch (mailErr) {
      console.error('Reset email error:', mailErr.message)
      emailSent = false
    }
    res.json({ success: true, email: student.email, name: student.name, password, emailSent })
  } catch (err) {
    console.error('Reset password error:', err)
    res.status(500).json({ error: 'Failed to reset password' })
  }
})

router.delete('/:id', async (req, res) => {
  try {
    try {
      await auth.deleteUser(req.params.id)
    } catch (e) {
      if (e.code !== 'auth/user-not-found') throw e
    }
    await db.collection('users').doc(req.params.id).delete()
    res.json({ success: true })
  } catch (err) {
    console.error('Delete student error:', err)
    res.status(500).json({ error: 'Failed to delete student' })
  }
})

export default router
