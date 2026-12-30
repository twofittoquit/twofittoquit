import { useState } from "react"
import data from "../data/data"
import GlassIcon from "../components/GlassIcon"

export default function FAQ() {
  const [open, setOpen] = useState(null)

  return (
    <section id="faq" className="sec" style={{ background:"transparent", padding:"100px 0" }}>
      <div className="faq-box" style={{ maxWidth:740, margin:"0 auto", padding:"60px 48px", background:"rgba(255,255,255,0.3)", backdropFilter:"blur(20px)", WebkitBackdropFilter:"blur(20px)", borderRadius:32, border:"1px solid rgba(255,255,255,0.55)", boxShadow:"0 8px 48px rgba(0,0,0,0.05)" }}>
        <h2 className="reveal" style={{ fontFamily:"Cormorant Garamond,serif",fontSize:"clamp(2rem,3.5vw,3rem)",fontWeight:700,color:"#1a1a1a",textAlign:"center",marginBottom:56 }}>Questions we hear often</h2>
        <div className="reveal">
          {data.faq.map((item,i) => (
            <div key={i} style={{ borderBottom:"1px solid rgba(26,26,26,0.08)" }}>
              <button onClick={()=>setOpen(open===i?null:i)} style={{ width:"100%",textAlign:"left",padding:"20px 0",minHeight:56,display:"flex",justifyContent:"space-between",alignItems:"center",background:"none",border:"none",cursor:"pointer",gap:20 }}>
                <span style={{ fontSize:16,fontWeight:500,color:"#1a1a1a",lineHeight:1.4,textAlign:"left" }}>{item.q}</span>
                <GlassIcon name={open===i?"minus":"plus"} size={32} iconSize={15} round variant={open===i?"solid":undefined} />
              </button>
              {open===i && (
                <div style={{ paddingBottom:22,fontSize:15,color:"rgba(26,26,26,0.55)",lineHeight:1.85 }}>{item.a}</div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
