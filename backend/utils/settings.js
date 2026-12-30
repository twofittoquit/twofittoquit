import { db } from '../config/firebase.js'

export const SETTINGS_DOC = 'config/settings'

export const defaultSettings = () => ({
  courseName: 'Running Course for Beginners',
  coursePrice: 2999,
  courseOriginalPrice: 5999,
  whatsappGroupLink: '',
  whatsappNumber: '',
  accessDays: 30,
  instagramUrl: '',
  youtubeUrl: '',
  email: '',
  heroVideoUrl: '',
  refundDays: 7,
})

export async function getSettings() {
  const defaults = defaultSettings()
  try {
    const snap = await db.doc(SETTINGS_DOC).get()
    return snap.exists ? { ...defaults, ...snap.data() } : defaults
  } catch {
    return defaults
  }
}

export async function getAccessDays() {
  const s = await getSettings()
  const n = parseInt(s.accessDays)
  return n > 0 ? n : 30
}

export async function getPrice() {
  const s = await getSettings()
  const n = parseInt(s.coursePrice)
  return n > 0 ? n : 2999
}
