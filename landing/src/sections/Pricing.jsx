import { useEffect, useState } from "react"
import data from "../data/data"
import EnrollForm from "./EnrollForm"
import CtaButton from "../components/CtaButton"
import CountUp from "../components/CountUp"

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000"

export default function Pricing() {
  const p = data.pricing
  const [price, setPrice] = useState(p.price)
  const [originalPrice, setOriginalPrice] = useState(p.original)
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [settings, setSettings] = useState({})

  useEffect(() => {
    const open = () => setShowForm(true)
    window.addEventListener("open-enroll", open)
    return () => window.removeEventListener("open-enroll", open)
  }, [])

  useEffect(() => {
    fetch(`${BACKEND_URL}/api/settings`)
      .then(r => r.json())
      .then(data => {
        if (data.success) {
          setSettings(data.settings)
          if (data.settings.coursePrice) setPrice(`₹${Number(data.settings.coursePrice).toLocaleString('en-IN')}`)
          if (data.settings.courseOriginalPrice) setOriginalPrice(`₹${Number(data.settings.courseOriginalPrice).toLocaleString('en-IN')}`)
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const discount = settings.coursePrice && settings.courseOriginalPrice
    ? Math.round((1 - Number(settings.coursePrice) / Number(settings.courseOriginalPrice)) * 100)
    : 0

  return (
    <>
      <section id="pricing" className="sec" style={{ background:"transparent", padding:"100px 0" }}>
        <div className="wrap two-col" style={{ maxWidth:1100, margin:"0 auto", padding:"0 48px", display:"grid", gridTemplateColumns:"1fr 1fr", gap:80, alignItems:"center" }}>
          <div className="reveal-l">
            <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:16 }}>
              <div style={{ width:24, height:2, background:"#DC6428", borderRadius:2 }} />
              <span style={{ fontSize:11, fontWeight:700, color:"#DC6428", letterSpacing:2.5, textTransform:"uppercase" }}>{p.eyebrow}</span>
            </div>
            <h2 style={{ fontFamily:"Cormorant Garamond,serif", fontSize:"clamp(2.5rem,4vw,4rem)", fontWeight:700, color:"#1a1a1a", lineHeight:1.05, marginBottom:18, whiteSpace:"pre-line" }}>{p.headline}</h2>
            <p style={{ fontSize:15, color:"rgba(26,26,26,0.55)", lineHeight:1.8 }}>One course. Everything you need to go from the couch to your first run — taught by people who started exactly where you are.</p>
            <div className="price-stats" style={{ marginTop:32, display:"flex", gap:24 }}>
              {[{val:"500+",label:"Students"},{val:"4.9★",label:"Rating"},{val:"6 Weeks",label:"Duration"}].map((s,i)=>(
                <div key={i} style={{ textAlign:"center" }}>
                  <p style={{ fontFamily:"Cormorant Garamond,serif", fontSize:22, fontWeight:700, color:"#1a1a1a" }}><CountUp value={s.val} /></p>
                  <p style={{ fontSize:11, color:"rgba(26,26,26,0.45)", marginTop:2 }}>{s.label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="reveal-r price-card" style={{ background:"#fff", borderRadius:28, padding:44, boxShadow:"0 32px 80px rgba(0,0,0,0.1)", border:"1px solid rgba(220,100,40,0.12)", position:"relative", overflow:"hidden" }}>
            <div style={{ position:"absolute", top:-50, right:-50, width:180, height:180, borderRadius:"50%", background:"linear-gradient(135deg,#F2A96E,#DC6428)", opacity:0.08 }} />
            <div style={{ display:"flex", alignItems:"baseline", gap:14, marginBottom:32, flexWrap:"wrap" }}>
              {loading ? (
                <span style={{ fontSize:20, color:"rgba(26,26,26,0.4)" }}>Loading...</span>
              ) : (
                <>
                  <span className="price-num" style={{ fontFamily:"Cormorant Garamond,serif", fontSize:60, fontWeight:700, color:"#1a1a1a", lineHeight:1 }}>{price}</span>
                  <span style={{ fontSize:22, color:"rgba(26,26,26,0.3)", textDecoration:"line-through" }}>{originalPrice}</span>
                  {discount > 0 && <span style={{ background:"rgba(220,100,40,0.1)", color:"#DC6428", fontSize:11, fontWeight:700, padding:"4px 10px", borderRadius:999 }}>{discount}% OFF</span>}
                </>
              )}
            </div>
            <ul style={{ listStyle:"none", marginBottom:32 }}>
              {p.features.map((f,i) => {
                const label = /lifetime/i.test(f) ? `${settings.accessDays || 30} days course access` : f
                return (
                <li key={i} style={{ display:"flex", alignItems:"center", gap:12, padding:"10px 0", borderBottom:"1px solid rgba(26,26,26,0.06)", fontSize:14, color:"rgba(26,26,26,0.75)" }}>
                  <div style={{ width:22, height:22, borderRadius:"50%", background:"rgba(220,100,40,0.1)", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, fontSize:10, color:"#DC6428" }}>✓</div>
                  {label}
                </li>
              )})}
            </ul>
            <CtaButton block />
            <p className="cta-note" style={{ marginTop:14 }}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight:6, verticalAlign:"-2px" }}><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>{p.note}
            </p>
          </div>
        </div>
      </section>

      {showForm && (
        <EnrollForm
          onClose={() => setShowForm(false)}
          settings={settings}
          priceDisplay={price}
        />
      )}
    </>
  )
}
