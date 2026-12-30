import crypto from 'crypto'
import { auth, db } from '../config/firebase.js'
import { sendWelcomeEmail } from './sendEmail.js'
import { getAccessDays } from './settings.js'

const generatePassword = () => {
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789@#$!'
  const bytes = crypto.randomBytes(12)
  return Array.from(bytes).map(b => chars[b % chars.length]).join('')
}

export async function markLeadPaid(email) {
  try {
    const snap = await db.collection('leads').where('email', '==', email).get()
    const batch = db.batch()
    snap.docs.forEach(d => batch.update(d.ref, { status: 'paid', paidAt: new Date().toISOString() }))
    await batch.commit()
  } catch (err) {
    console.error('Lead status update error:', err.message)
  }
}

async function getLeadAttribution(email) {
  try {
    const snap = await db.collection('leads').where('email', '==', email).get()
    const docs = snap.docs.map(d => d.data()).filter(d => d.source).sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)))
    const first = docs[0]
    if (!first) return {}
    return { source: first.source, medium: first.medium || 'none', campaign: first.campaign || '' }
  } catch {
    return {}
  }
}

export { generatePassword }

export async function fulfillEnrollment({ name, email, phone, paymentId, amount }) {
  const lock = db.collection('payments').doc(paymentId)
  try {
    await lock.create({ email, amount, createdAt: new Date().toISOString() })
  } catch (e) {
    if (e.code === 6 || /already exists/i.test(e.message || '')) return { alreadyDone: true }
    throw e
  }

  try {
    return await runFulfillment({ name, email, phone, paymentId, amount })
  } catch (err) {
    await lock.delete().catch(() => {})
    throw err
  }
}

async function runFulfillment({ name, email, phone, paymentId, amount }) {

  const tempPassword = generatePassword()
  let userRecord
  try {
    userRecord = await auth.createUser({ email, password: tempPassword, displayName: name })
  } catch (e) {
    if (e.code === 'auth/email-already-exists') {
      userRecord = await auth.getUserByEmail(email)
      await auth.updateUser(userRecord.uid, { password: tempPassword })
    } else {
      throw e
    }
  }

  const courseSnap = await db.collection('courses').where('published', '==', true).limit(1).get()
  const courseId = courseSnap.empty ? '' : courseSnap.docs[0].id

  const attribution = await getLeadAttribution(email)
  const days = await getAccessDays()
  const accessExpiresAt = new Date()
  accessExpiresAt.setDate(accessExpiresAt.getDate() + days)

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
    paymentAmount: amount,
    paymentId,
    activeSessionId: null,
    ...attribution,
  }, { merge: true })

  await markLeadPaid(email)

  try {
    await sendWelcomeEmail({
      to: email,
      name,
      email,
      password: tempPassword,
      loginUrl: process.env.DASHBOARD_URL || 'http://localhost:5174',
      accessUntil: accessExpiresAt.toISOString(),
    })
  } catch (emailErr) {
    console.error('Email error:', emailErr.message)
  }

  return { alreadyDone: false, uid: userRecord.uid }
}
