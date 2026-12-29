import { useEffect, useState } from "react"

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000"

let cache = null
let pending = null

const load = () => {
  if (cache) return Promise.resolve(cache)
  if (!pending) {
    pending = fetch(`${BACKEND_URL}/api/settings`)
      .then(r => r.json())
      .then(d => {
        cache = d.success ? d.settings : {}
        return cache
      })
      .catch(() => ({}))
  }
  return pending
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
