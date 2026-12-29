import data from "../data/data"
import { Link } from "react-router-dom"
import useSettings from "../hooks/useSettings"

export default function Footer() {
  const cfg = useSettings()
  const base = data.brand
  const phone = (cfg.whatsappNumber || "").replace(/\D/g, "")
  const b = {
    name: base.name,
    instagram: cfg.instagramUrl || base.instagram,
    youtube: cfg.youtubeUrl || base.youtube,
    whatsapp: phone ? `https://wa.me/${phone}` : (cfg.whatsappGroupLink || base.whatsapp),
    email: cfg.email || base.email,
  }
  const quickLinks = [
    { label:"About", href:"#about" },
    { label:"Course", href:"#course" },
    { label:"Pricing", href:"#pricing" },
    { label:"FAQ", href:"#faq" },
  ]
  const socials = [
    {
      label:"Instagram", href:b.instagram, icon:(
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="0.5" fill="currentColor"/>
        </svg>
      )
    },
    {
      label:"YouTube", href:b.youtube, icon:(
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46A2.78 2.78 0 0 0 1.46 6.42 29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58 2.78 2.78 0 0 0 1.95 1.96C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.96-1.96A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z"/><polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02" fill="currentColor" stroke="none"/>
        </svg>
      )
    },
    {
      label:"WhatsApp", href:b.whatsapp, icon:(
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>
        </svg>
      )
    },
    {
      label:b.email, href:`mailto:${b.email}`, icon:(
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>
        </svg>
      )
    },
  ]
  return (
    <footer style={{ background:"rgba(250,247,242,0.85)", backdropFilter:"blur(24px)", WebkitBackdropFilter:"blur(24px)", borderTop:"1px solid rgba(220,100,40,0.12)", padding:"64px 0 32px" }} className="footer">
      <div className="wrap" style={{ maxWidth:1200, margin:"0 auto", padding:"0 48px" }}>
        <div className="foot-grid" style={{ display:"grid", gridTemplateColumns:"2fr 1fr 1fr", gap:60, paddingBottom:48, borderBottom:"1px solid rgba(26,26,26,0.08)" }}>
          <div>
            <p style={{ fontFamily:"Cormorant Garamond,serif", fontSize:28, fontWeight:700, color:"#1a1a1a", marginBottom:10 }}>{b.name}</p>
            <p style={{ fontSize:14, color:"rgba(26,26,26,0.5)", lineHeight:1.7, maxWidth:280 }}>Started at 50. Running marathons. Teaching beginners. It's never too late to start.</p>
            <div style={{ display:"flex", gap:14, marginTop:24 }}>
              {socials.map(s => (
                <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" title={s.label}
                  style={{ width:40, height:40, borderRadius:12, background:"rgba(220,100,40,0.08)", border:"1px solid rgba(220,100,40,0.15)", display:"flex", alignItems:"center", justifyContent:"center", color:"#DC6428", transition:"all 0.2s", textDecoration:"none" }}
                  onMouseEnter={e=>{ e.currentTarget.style.background="#DC6428"; e.currentTarget.style.color="#fff" }}
                  onMouseLeave={e=>{ e.currentTarget.style.background="rgba(220,100,40,0.08)"; e.currentTarget.style.color="#DC6428" }}>
                  {s.icon}
                </a>
              ))}
            </div>
          </div>
          <div>
            <p style={{ fontSize:12, fontWeight:700, color:"#DC6428", letterSpacing:2, textTransform:"uppercase", marginBottom:20 }}>Quick Links</p>
            <ul style={{ listStyle:"none", display:"flex", flexDirection:"column", gap:12 }}>
              {quickLinks.map(l => (
                <li key={l.label}>
                  <a href={l.href} style={{ fontSize:14, color:"rgba(26,26,26,0.55)", textDecoration:"none", transition:"color 0.2s" }}
                    onMouseEnter={e=>e.currentTarget.style.color="#DC6428"}
                    onMouseLeave={e=>e.currentTarget.style.color="rgba(26,26,26,0.55)"}>
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p style={{ fontSize:12, fontWeight:700, color:"#DC6428", letterSpacing:2, textTransform:"uppercase", marginBottom:20 }}>Contact</p>
            <ul style={{ listStyle:"none", display:"flex", flexDirection:"column", gap:12 }}>
              <li><a href={b.instagram} target="_blank" rel="noopener noreferrer" style={{ fontSize:14, color:"rgba(26,26,26,0.55)", textDecoration:"none", transition:"color 0.2s" }} onMouseEnter={e=>e.currentTarget.style.color="#DC6428"} onMouseLeave={e=>e.currentTarget.style.color="rgba(26,26,26,0.55)"}>Instagram</a></li>
              <li><a href={b.youtube} style={{ fontSize:14, color:"rgba(26,26,26,0.55)", textDecoration:"none", transition:"color 0.2s" }} onMouseEnter={e=>e.currentTarget.style.color="#DC6428"} onMouseLeave={e=>e.currentTarget.style.color="rgba(26,26,26,0.55)"}>YouTube</a></li>
              <li><a href={b.whatsapp} target="_blank" rel="noopener noreferrer" style={{ fontSize:14, color:"rgba(26,26,26,0.55)", textDecoration:"none", transition:"color 0.2s" }} onMouseEnter={e=>e.currentTarget.style.color="#DC6428"} onMouseLeave={e=>e.currentTarget.style.color="rgba(26,26,26,0.55)"}>WhatsApp</a></li>
              <li><a href={`mailto:${b.email}`} style={{ fontSize:14, color:"rgba(26,26,26,0.55)", textDecoration:"none", transition:"color 0.2s" }} onMouseEnter={e=>e.currentTarget.style.color="#DC6428"} onMouseLeave={e=>e.currentTarget.style.color="rgba(26,26,26,0.55)"}>Email</a></li>
            </ul>
          </div>
        </div>
        <div style={{ paddingTop:28, display:"flex", justifyContent:"center", alignItems:"center", flexDirection:"column", gap:14 }}>
          <div style={{ display:"flex", gap:20, flexWrap:"wrap", justifyContent:"center" }}>
            {[["Privacy Policy","/privacy"],["Terms & Conditions","/terms"],["Refund Policy","/refund"]].map(([t,to]) => (
              <Link key={to} to={to} style={{ fontSize:13, color:"rgba(26,26,26,0.55)", textDecoration:"none" }}>{t}</Link>
            ))}
          </div>
          <p style={{ fontSize:12, color:"rgba(26,26,26,0.3)" }}>© 2026 Two Fit to Quit. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
