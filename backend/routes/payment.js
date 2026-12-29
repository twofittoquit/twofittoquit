import express from 'express'
import Razorpay from 'razorpay'
import crypto from 'crypto'
import { db } from '../config/firebase.js'
import { getPrice } from '../utils/settings.js'
import { fulfillEnrollment } from '../utils/enroll.js'
import { validateLead } from '../utils/validate.js'
import { rateLimit } from '../middleware/rateLimit.js'
import { cleanAttribution } from '../utils/attribution.js'

const leadLimit = rateLimit({ windowMs: 10 * 60 * 1000, max: 6, message: 'Too many attempts. Please try again in a few minutes.' })
const sameEmailLimit = rateLimit({ windowMs: 10 * 60 * 1000, max: 3, keyFn: req => String(req.body?.email || '').toLowerCase(), message: 'This email was submitted too many times. Please try again later.' })
const orderLimit = rateLimit({ windowMs: 10 * 60 * 1000, max: 10, message: 'Too many attempts. Please try again in a few minutes.' })
const verifyLimit = rateLimit({ windowMs: 10 * 60 * 1000, max: 20, message: 'Too many attempts. Please try again in a few minutes.' })

const router = express.Router()

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'MOCK_KEY_ID',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'MOCK_KEY_SECRET',
})

const safeEqualHex = (a, b) => {
  const x = Buffer.from(a || '', 'hex')
  const y = Buffer.from(b || '', 'hex')
  return x.length === y.length && x.length > 0 && crypto.timingSafeEqual(x, y)
}

router.post('/save-lead', leadLimit, sameEmailLimit, async (req, res) => {
  try {
    const result = await validateLead(req.body)
    if (!result.ok) {
      return res.status(400).json({ success: false, field: result.field, error: result.error })
    }
    const { name, email, phone } = result.value
    const timestamp = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })
    await db.collection('leads').add({
      name, email, phone,
      status: 'form_filled',
      ...cleanAttribution(req.body),
      timestamp,
      createdAt: new Date().toISOString(),
    })
    res.json({ success: true })
  } catch (err) {
    console.error('Save lead error:', err)
    res.status(500).json({ success: false, error: 'Failed to save lead' })
  }
})

router.post('/create-order', orderLimit, async (req, res) => {
  try {
    const result = await validateLead(req.body)
    if (!result.ok) {
      return res.status(400).json({ success: false, field: result.field, error: result.error })
    }
    const { name, email, phone } = result.value
    const amount = await getPrice()
    const order = await razorpay.orders.create({
      amount: amount * 100,
      currency: 'INR',
      receipt: `receipt_${Date.now()}`,
      notes: { type: 'course', name, email, phone },
    })
    res.json({ success: true, order })
  } catch (err) {
    console.error('Create order error:', err)
    res.status(500).json({ success: false, error: 'Failed to create order' })
  }
})

router.post('/verify', verifyLimit, async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, name, email, phone } = req.body

    const expected = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || '')
      .update(razorpay_order_id + '|' + razorpay_payment_id)
      .digest('hex')

    if (!safeEqualHex(razorpay_signature, expected)) {
      return res.status(400).json({ success: false, error: 'Invalid signature' })
    }

    const order = await razorpay.orders.fetch(razorpay_order_id)
    const expectedAmount = await getPrice()
    if (order.amount !== expectedAmount * 100) {
      return res.status(400).json({ success: false, error: 'Invalid payment amount' })
    }

    await fulfillEnrollment({
      name, email, phone,
      paymentId: razorpay_payment_id,
      amount: order.amount / 100,
    })

    res.json({ success: true })
  } catch (err) {
    console.error('Verify route error:', err)
    res.status(500).json({ success: false, error: 'Verification failed' })
  }
})

router.post('/webhook', async (req, res) => {
  try {
    const signature = req.headers['x-razorpay-signature']
    const expected = crypto
      .createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET || '')
      .update(req.body)
      .digest('hex')

    if (!safeEqualHex(signature, expected)) {
      return res.status(400).json({ error: 'Invalid signature' })
    }

    const event = JSON.parse(req.body.toString())
    if (event.event === 'payment.captured') {
      const payment = event.payload.payment.entity
      const { name, email, phone } = payment.notes || {}
      if (email) {
        await fulfillEnrollment({
          name: name || email,
          email,
          phone: phone || '',
          paymentId: payment.id,
          amount: payment.amount / 100,
        })
      }
    }

    res.json({ received: true })
  } catch (err) {
    console.error('Webhook error:', err)
    res.status(500).json({ error: 'Webhook processing failed' })
  }
})

export default router
