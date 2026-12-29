import { useEffect, useRef, useState } from "react"

export default function CountUp({ value, duration = 1400 }) {
  const match = String(value).match(/^([\d.]+)(.*)$/)
  const ref = useRef(null)
  const [text, setText] = useState(String(value))

  useEffect(() => {
    if (!match) return
    const target = parseFloat(match[1])
    const suffix = match[2]
    const decimals = (match[1].split(".")[1] || "").length
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reduce) return
    setText(`${(0).toFixed(decimals)}${suffix}`)
    let raf
    const obs = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      obs.disconnect()
      const start = performance.now()
      const tick = (now) => {
        const p = Math.min((now - start) / duration, 1)
        const eased = 1 - Math.pow(1 - p, 3)
        setText(`${(target * eased).toFixed(decimals)}${suffix}`)
        if (p < 1) raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
    }, { threshold: 0.4 })
    if (ref.current) obs.observe(ref.current)
    return () => { obs.disconnect(); cancelAnimationFrame(raf) }
  }, [value])

  return <span ref={ref}>{text}</span>
}
