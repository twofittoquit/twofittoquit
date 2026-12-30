import { useEffect, useState } from 'react'

let cache = null
let pending = null

const load = () => {
  if (cache) return Promise.resolve(cache)
  if (!pending) {
    pending = fetch(`${import.meta.env.VITE_BACKEND_URL}/api/settings`)
      .then(r => r.json())
      .then(d => {
        cache = d.success ? d.settings : {}
        return cache
      })
      .catch(() => {
        pending = null
        return {}
      })
  }
  return pending
}

export const whatsappLink = (cfg) => {
  const num = String(cfg.whatsappNumber || '').replace(/\D/g, '')
  if (num) return `https://wa.me/${num}`
  return cfg.whatsappGroupLink || ''
}

export default function useSettings() {
  const [settings, setSettings] = useState(cache || {})
  useEffect(() => {
    let active = true
    load().then(s => { if (active) setSettings(s) })
    return () => { active = false }
  }, [])
  return settings
}
