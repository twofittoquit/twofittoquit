import { useState, useEffect } from "react"
import data from "../data/data"
import CtaButton from "../components/CtaButton"

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 30)
    window.addEventListener("scroll", fn)
    return () => window.removeEventListener("scroll", fn)
  }, [])
  return (
    <nav className="top-nav" style={{
      position:"fixed", top:16, left:"50%", transform:"translateX(-50%)",
      width:"calc(100% - 40px)", maxWidth:1100, zIndex:100,
      background: scrolled ? "rgba(250,247,242,0.88)" : "rgba(255,255,255,0.55)",
      backdropFilter:"blur(24px)", WebkitBackdropFilter:"blur(24px)",
      borderRadius:999, border:"1px solid rgba(255,255,255,0.85)",
      boxShadow: scrolled ? "0 8px 40px rgba(0,0,0,0.10)" : "0 4px 24px rgba(0,0,0,0.06)",
      padding:"10px 20px 10px 28px",
      display:"flex", alignItems:"center", justifyContent:"space-between",
      transition:"all 0.3s ease"
    }}>
      <span className="nav-brand" style={{ fontFamily:"Cormorant Garamond,serif", fontSize:21, fontWeight:700, color:"#1a1a1a", letterSpacing:"-0.3px" }}>
        {data.brand.name}
      </span>
      <ul className="nav-links" style={{ display:"flex", gap:36, listStyle:"none" }}>
        {data.nav.links.map(l => (
          <li key={l.label}>
            <a href={l.href} style={{ fontSize:13, fontWeight:500, color:"rgba(26,26,26,0.6)", textDecoration:"none", transition:"color 0.2s" }}
              onMouseEnter={e=>e.target.style.color="#DC6428"}
              onMouseLeave={e=>e.target.style.color="rgba(26,26,26,0.6)"}>
              {l.label}
            </a>
          </li>
        ))}
      </ul>
      <span className="nav-cta"><CtaButton small /></span>
      <button type="button" className="nav-burger" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen(o => !o)}>
        {open ? (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#1a1a1a" strokeWidth="2.2" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        ) : (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#1a1a1a" strokeWidth="2.2" strokeLinecap="round"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg>
        )}
      </button>
      <div className={`nav-menu${open ? " open" : ""}`}>
        {data.nav.links.map(l => (
          <a key={l.label} href={l.href} onClick={() => setOpen(false)}>{l.label}</a>
        ))}
        <div onClick={() => setOpen(false)}><CtaButton block /></div>
      </div>
    </nav>
  )
}
