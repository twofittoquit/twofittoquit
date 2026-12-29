import { useLocation, useNavigate } from "react-router-dom"
import { useEffect } from "react"
import useSeo from "../hooks/useSeo"

export default function Success() {
  const location = useLocation()
  const navigate = useNavigate()
  const { name, whatsappLink, dashboardUrl } = location.state || {}
  useSeo({ title: "Enrollment confirmed | Two Fit to Quit", description: "Your enrollment is confirmed.", path: "/success", noindex: true })

  useEffect(() => {
    if (!location.state) navigate("/")
  }, [])

  return (
    <main style={{ minHeight:"100vh", background:"linear-gradient(145deg,#FAF7F2,#F5EDE0,#EDE8F5)", display:"flex", alignItems:"center", justifyContent:"center", padding:24 }}>
      <div style={{ background:"#fff", borderRadius:28, padding:"56px 48px", maxWidth:520, width:"100%", textAlign:"center", boxShadow:"0 32px 80px rgba(0,0,0,0.1)" }}>
        <div style={{ width:80, height:80, borderRadius:"50%", background:"rgba(220,100,40,0.12)", border:"2px solid rgba(220,100,40,0.3)", display:"flex", alignItems:"center", justifyContent:"center", margin:"0 auto 24px" }}><svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="#DC6428" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg></div>

        <h1 style={{ fontFamily:"Cormorant Garamond,serif", fontSize:"clamp(2rem,4vw,2.8rem)", fontWeight:700, color:"#1a1a1a", marginBottom:12 }}>
          Welcome, {name || "Runner"}!
        </h1>
        <p style={{ fontSize:16, color:"rgba(26,26,26,0.55)", lineHeight:1.7, marginBottom:40 }}>
          Your enrollment is confirmed. Your login ID and password are being sent to your email.
        </p>

        <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
          {whatsappLink && whatsappLink !== "#" && (
            <a href={whatsappLink} target="_blank" rel="noopener noreferrer" style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:10, background:"#fff", color:"#DC6428", border:"1.5px solid #DC6428", fontWeight:700, fontSize:15, padding:"15px", borderRadius:999, textDecoration:"none", boxShadow:"0 8px 24px rgba(37,211,102,0.3)" }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
              Join WhatsApp Group
            </a>
          )}

          {dashboardUrl && dashboardUrl !== "#" && (
            <a href={dashboardUrl} style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:8, background:"#DC6428", color:"#fff", fontWeight:700, fontSize:15, padding:"15px", borderRadius:999, textDecoration:"none", boxShadow:"0 8px 24px rgba(220,100,40,0.3)" }}>
              Go to Dashboard
            </a>
          )}

          <p style={{ fontSize:13, color:"rgba(26,26,26,0.4)", marginTop:8 }}>
            Check your spam folder if the email does not arrive in a few minutes.
          </p>
        </div>
      </div>
    </main>
  )
}
