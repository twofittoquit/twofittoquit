import { Link } from "react-router-dom"
import useSeo from "../hooks/useSeo"

export default function NotFound() {
  useSeo({ title: "Page not found | Two Fit to Quit", description: "This page does not exist.", path: "/404", noindex: true })
  return (
    <main style={{ minHeight:"100vh", display:"flex", alignItems:"center", justifyContent:"center", padding:24, textAlign:"center" }}>
      <div>
        <p style={{ fontFamily:"Cormorant Garamond,serif", fontSize:"clamp(4rem,18vw,8rem)", fontWeight:700, color:"#DC6428", lineHeight:1 }}>404</p>
        <h1 style={{ fontFamily:"Cormorant Garamond,serif", fontSize:"clamp(1.6rem,6vw,2.4rem)", fontWeight:700, color:"#1a1a1a", margin:"12px 0 10px" }}>This page took a wrong turn.</h1>
        <p style={{ fontSize:16, color:"rgba(26,26,26,0.6)", marginBottom:28 }}>Let's get you back on the track.</p>
        <Link to="/" style={{ display:"inline-flex", alignItems:"center", justifyContent:"center", minHeight:52, padding:"0 34px", background:"#DC6428", color:"#fff", fontWeight:700, fontSize:16, borderRadius:999, textDecoration:"none", boxShadow:"0 8px 28px rgba(220,100,40,0.38)" }}>Back to home</Link>
      </div>
    </main>
  )
}
