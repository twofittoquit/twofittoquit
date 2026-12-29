import express from 'express'
import { db } from '../config/firebase.js'
import { authMiddleware } from '../middleware/authMiddleware.js'
import { adminMiddleware } from '../middleware/adminMiddleware.js'

const router = express.Router()

router.get('/mine', authMiddleware, async (req, res) => {
  try {
    const userSnap = await db.collection('users').doc(req.user.uid).get()
    if (!userSnap.exists) return res.status(404).json({ error: 'User not found' })
    const user = userSnap.data()
    const expired = user.accessExpiresAt && new Date(user.accessExpiresAt) < new Date()
    if (user.hasAccess === false || expired) {
      return res.status(403).json({ error: expired ? 'Access expired' : 'Access revoked' })
    }
    const snap = await db.collection('courses').where('published', '==', true).limit(1).get()
    if (snap.empty) return res.json({ success: true, course: null })
    const doc = snap.docs[0]
    res.json({ success: true, course: { id: doc.id, ...doc.data() } })
  } catch (err) {
    console.error('Get my course error:', err)
    res.status(500).json({ error: 'Failed to load course' })
  }
})

router.get('/', adminMiddleware, async (req, res) => {
  try {
    const snap = await db.collection('courses').get()
    res.json({ success: true, courses: snap.docs.map(d => ({ id: d.id, ...d.data() })) })
  } catch (err) {
    console.error('List courses error:', err)
    res.status(500).json({ error: 'Failed to load courses' })
  }
})

router.get('/:id', adminMiddleware, async (req, res) => {
  try {
    const snap = await db.collection('courses').doc(req.params.id).get()
    if (!snap.exists) return res.status(404).json({ error: 'Course not found' })
    res.json({ success: true, course: { id: snap.id, chapters: [], ...snap.data() } })
  } catch (err) {
    console.error('Get course error:', err)
    res.status(500).json({ error: 'Failed to load course' })
  }
})

router.post('/', adminMiddleware, async (req, res) => {
  try {
    const { title, description = '', price = 0, thumbnailUrl = '' } = req.body
    if (!title || !title.trim()) return res.status(400).json({ error: 'Title is required' })
    const ref = await db.collection('courses').add({
      title: title.trim(),
      description,
      price: Number(price) || 0,
      thumbnailUrl,
      published: false,
      chapters: [],
      createdAt: new Date().toISOString(),
    })
    res.json({ success: true, id: ref.id })
  } catch (err) {
    console.error('Create course error:', err)
    res.status(500).json({ error: 'Failed to create course' })
  }
})

router.put('/:id', adminMiddleware, async (req, res) => {
  try {
    const { title, description, price, thumbnailUrl } = req.body
    if (!title || !title.trim()) return res.status(400).json({ error: 'Title is required' })
    await db.collection('courses').doc(req.params.id).update({
      title: title.trim(),
      description: description || '',
      price: Number(price) || 0,
      thumbnailUrl: thumbnailUrl || '',
      updatedAt: new Date().toISOString(),
    })
    res.json({ success: true })
  } catch (err) {
    console.error('Update course error:', err)
    res.status(500).json({ error: 'Failed to update course' })
  }
})

router.patch('/:id/publish', adminMiddleware, async (req, res) => {
  try {
    const published = !!req.body.published
    const ref = db.collection('courses').doc(req.params.id)
    if (published) {
      const others = await db.collection('courses').where('published', '==', true).get()
      const batch = db.batch()
      others.docs.filter(d => d.id !== req.params.id).forEach(d => batch.update(d.ref, { published: false }))
      batch.update(ref, { published: true })
      await batch.commit()
    } else {
      await ref.update({ published: false })
    }
    res.json({ success: true })
  } catch (err) {
    console.error('Publish course error:', err)
    res.status(500).json({ error: 'Failed to update course' })
  }
})

router.put('/:id/chapters', adminMiddleware, async (req, res) => {
  try {
    const { chapters } = req.body
    if (!Array.isArray(chapters)) return res.status(400).json({ error: 'chapters must be an array' })
    await db.collection('courses').doc(req.params.id).update({
      chapters,
      updatedAt: new Date().toISOString(),
    })
    res.json({ success: true })
  } catch (err) {
    console.error('Update chapters error:', err)
    res.status(500).json({ error: 'Failed to update chapters' })
  }
})

router.delete('/:id', adminMiddleware, async (req, res) => {
  try {
    await db.collection('courses').doc(req.params.id).delete()
    res.json({ success: true })
  } catch (err) {
    console.error('Delete course error:', err)
    res.status(500).json({ error: 'Failed to delete course' })
  }
})

export default router
