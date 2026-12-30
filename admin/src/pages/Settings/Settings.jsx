import { useEffect, useState } from 'react'
import { adminFetch } from '../../utils/adminFetch.js'
import styles from './Settings.module.css'
import ServiceStatus from './ServiceStatus.jsx'

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL

export default function Settings() {
  const [settings, setSettings] = useState({
    courseName: '',
    coursePrice: '',
    courseOriginalPrice: '',
    whatsappGroupLink: '',
    whatsappNumber: '',
    accessDays: 30,
    instagramUrl: '',
    youtubeUrl: '',
    email: '',
    heroVideoUrl: '',
    refundDays: 7,
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => { fetchSettings() }, [])

  const fetchSettings = async () => {
    try {
      const res = await adminFetch(`${BACKEND_URL}/api/settings`)
      const data = await res.json()
      if (data.success) setSettings(data.settings)
    } catch (err) {
      console.error('Settings fetch error:', err)
    }
    setLoading(false)
  }

  const handleChange = (e) => {
    setSettings(prev => ({ ...prev, [e.target.name]: e.target.value }))
    setSaved(false)
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const res = await adminFetch(`${BACKEND_URL}/api/settings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings)
      })
      const data = await res.json()
      if (data.success) { setSaved(true); setTimeout(() => setSaved(false), 3000) }
    } catch (err) {
      console.error('Save settings error:', err)
    }
    setSaving(false)
  }

  if (loading) return <div className={styles.loading}>Loading settings...</div>

  const Field = ({ label, name, type = 'text', prefix }) => (
    <div className={styles.field}>
      <label className={styles.label}>{label}</label>
      <div className={styles.inputWrap}>
        {prefix && <span className={styles.prefix}>{prefix}</span>}
        <input
          type={type}
          name={name}
          value={settings[name] || ''}
          onChange={handleChange}
          className={`${styles.input} ${prefix ? styles.withPrefix : ''}`}
        />
      </div>
    </div>
  )

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h2 className={styles.heading}>Settings</h2>
          <p className={styles.sub}>Manage site-wide configuration</p>
        </div>
        <button className={styles.saveBtn} onClick={handleSave} disabled={saving}>
          {saving ? 'Saving...' : saved ? 'Saved' : 'Save Changes'}
        </button>
      </div>

      <div className={styles.sections}>
        <ServiceStatus />

        <div className={styles.card}>
          <h3 className={styles.cardTitle}>Course Pricing</h3>
          <div className={styles.grid2}>
            <Field label="Course Name" name="courseName" />
            <Field label="Access Days" name="accessDays" type="number" />
            <Field label="Course Price (₹)" name="coursePrice" type="number" prefix="₹" />
            <Field label="Original Price (₹)" name="courseOriginalPrice" type="number" prefix="₹" />
          </div>
        </div>

        <div className={styles.card}>
          <h3 className={styles.cardTitle}>Contact & Social</h3>
          <div className={styles.grid2}>
            <Field label="WhatsApp Number" name="whatsappNumber" />
            <Field label="WhatsApp Group Link" name="whatsappGroupLink" />
            <Field label="Instagram URL" name="instagramUrl" />
            <Field label="YouTube URL" name="youtubeUrl" />
            <Field label="Email" name="email" type="email" />
          </div>
        </div>

        <div className={styles.card}>
          <h3 className={styles.cardTitle}>Landing Page Video</h3>
          <div className={styles.grid2}>
            <Field label="Hero Video Link (Bunny, YouTube or .mp4)" name="heroVideoUrl" />
            <Field label="Refund Window (days, 0 = no refund)" name="refundDays" type="number" />
          </div>
        </div>

      </div>
    </div>
  )
}
