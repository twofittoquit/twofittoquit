import data from "../data/data"

export default function CourseInsights() {
  const c = data.course
  const moduleIcons = ["footprints","calendar-days","salad","shield-check","repeat-2","flag"]
  return (
    <section id="course" className="sec" style={{ background:"transparent", padding:"100px 0" }}>
      <div className="wrap" style={{ maxWidth:1200, margin:"0 auto", padding:"0 48px" }}>
        <div className="reveal" style={{ maxWidth:620,marginBottom:60 }}>
          <div style={{ display:"flex",alignItems:"center",gap:8,marginBottom:16 }}>
            <div style={{ width:24,height:2,background:"#DC6428",borderRadius:2 }} />
            <span style={{ fontSize:11,fontWeight:700,color:"#DC6428",letterSpacing:2.5,textTransform:"uppercase" }}>{c.eyebrow}</span>
          </div>
          <h2 style={{ fontFamily:"Cormorant Garamond,serif",fontSize:"clamp(2.2rem,4vw,3.5rem)",fontWeight:700,color:"#1a1a1a",lineHeight:1.1,marginBottom:18,whiteSpace:"pre-line" }}>{c.headline}</h2>
          <p style={{ fontSize:15,color:"rgba(26,26,26,0.55)",lineHeight:1.8 }}>{c.sub}</p>
        </div>
        <div className="reveal mods" style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:0,marginBottom:56 }}>
          {c.modules.map((mod,i) => (
            <div key={i} style={{ display:"flex",gap:18,padding:"26px 16px",borderBottom:"1px solid rgba(26,26,26,0.08)",transition:"all 0.25s",borderRadius:8,cursor:"default" }}
              onMouseEnter={e=>{ e.currentTarget.style.background="rgba(220,100,40,0.04)"; e.currentTarget.querySelector(".mod-icon-box").style.background="rgba(220,100,40,0.15)"; e.currentTarget.querySelector(".mod-icon-box").style.borderColor="rgba(220,100,40,0.3)" }}
              onMouseLeave={e=>{ e.currentTarget.style.background="transparent"; e.currentTarget.querySelector(".mod-icon-box").style.background="rgba(26,26,26,0.05)"; e.currentTarget.querySelector(".mod-icon-box").style.borderColor="rgba(26,26,26,0.1)" }}>
              <div className="mod-icon-box" style={{ width:40,height:40,borderRadius:10,background:"rgba(26,26,26,0.05)",border:"1px solid rgba(26,26,26,0.1)",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,transition:"all 0.25s" }}>
                <i data-lucide={moduleIcons[i]||"circle"} style={{ width:17,height:17,stroke:"#DC6428" }}></i>
              </div>
              <div>
                <h3 style={{ fontSize:15,fontWeight:600,color:"#1a1a1a",marginBottom:5 }}>{mod.title}</h3>
                <p style={{ fontSize:14,color:"rgba(26,26,26,0.55)",lineHeight:1.7 }}>{mod.desc}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="reveal pics" style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:20 }}>
          {c.images.map((src,i) => (
            <div key={i} style={{ borderRadius:20,overflow:"hidden",aspectRatio:"16/10",boxShadow:"0 16px 48px rgba(0,0,0,0.09)" }}>
              <img src={src} alt={["Beginner runners on a morning run","Tara and Sushila coaching a first-time runner"][i] || "Running course preview"} loading="lazy" decoding="async" style={{ width:"100%",height:"100%",objectFit:"cover",transition:"transform 0.7s" }}
                onMouseEnter={e=>e.currentTarget.style.transform="scale(1.05)"}
                onMouseLeave={e=>e.currentTarget.style.transform="scale(1)"} />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
