import { useEffect, useState } from "react"
import CtaButton from "./CtaButton"
import useSettings from "../hooks/useSettings"

export default function StickyCta() {
  const [pastHero, setPastHero] = useState(false)
  const [atPricing, setAtPricing] = useState(false)
  const settings = useSettings()

  useEffect(() => {
    const onScroll = () => setPastHero(window.scrollY > 520)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    const target = document.getElementById("pricing")
    let obs
    if (target) {
      obs = new IntersectionObserver(([e]) => setAtPricing(e.isIntersecting), { threshold: 0.25 })
      obs.observe(target)
    }
    return () => {
      window.removeEventListener("scroll", onScroll)
      if (obs) obs.disconnect()
    }
  }, [])

  const price = settings.coursePrice ? `₹${Number(settings.coursePrice).toLocaleString("en-IN")}` : ""
  const show = pastHero && !atPricing

  return (
    <div className={`sticky-cta${show ? " show" : ""}`} aria-hidden={!show}>
      <div className="sticky-price">
        <span className="sticky-label">Course fee</span>
        <span className="sticky-amount">{price}</span>
      </div>
      <CtaButton block />
    </div>
  )
}
