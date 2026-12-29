import data from "../data/data"

export default function About() {
  const a = data.about
  return (
    <section id="about" className="sec" style={{ background:"transparent", padding:"100px 0" }}>
      <div className="wrap two-col" style={{ maxWidth:1200,margin:"0 auto",padding:"0 48px",display:"grid",gridTemplateColumns:"1fr 1fr",gap:80,alignItems:"center" }}>
        <div className="reveal-l about-pics" style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:16 }}>
          {a.images.map((src,i) => (
            <div key={i} className={i===1?"about-pic about-offset":"about-pic"} style={{ borderRadius:20,overflow:"hidden",aspectRatio:"3/4",boxShadow:"0 20px 60px rgba(0,0,0,0.1)",marginTop:i===1?40:0 }}>
              <img src={src} alt={["Tara and Sushila Thapa after a run in Dehradun","Tara and Sushila Thapa at a marathon event"][i] || "Tara and Sushila Thapa"} loading="lazy" decoding="async" style={{ width:"100%",height:"100%",objectFit:"cover",transition:"transform 0.7s" }}
                onMouseEnter={e=>e.currentTarget.style.transform="scale(1.05)"}
                onMouseLeave={e=>e.currentTarget.style.transform="scale(1)"} />
            </div>
          ))}
        </div>
        <div className="reveal-r">
          <div style={{ display:"flex",alignItems:"center",gap:8,marginBottom:16 }}>
            <div style={{ width:24,height:2,background:"#DC6428",borderRadius:2 }} />
            <span style={{ fontSize:11,fontWeight:700,color:"#DC6428",letterSpacing:2.5,textTransform:"uppercase" }}>{a.eyebrow}</span>
          </div>
          <h2 style={{ fontFamily:"Cormorant Garamond,serif",fontSize:"clamp(2rem,3.5vw,3rem)",fontWeight:700,color:"#1a1a1a",lineHeight:1.1,marginBottom:28,whiteSpace:"pre-line" }}>{a.headline}</h2>
          {a.body.split("\n\n").map((p,i) => (
            <p key={i} style={{ fontSize:15,color:"rgba(26,26,26,0.6)",lineHeight:1.85,marginBottom:18 }}>{p}</p>
          ))}
          <blockquote style={{ borderLeft:"3px solid #DC6428",paddingLeft:22,marginTop:32,background:"rgba(220,100,40,0.04)",padding:"16px 22px",borderRadius:"0 12px 12px 0" }}>
            <p style={{ fontFamily:"Cormorant Garamond,serif",fontSize:21,fontStyle:"italic",color:"#1a1a1a",lineHeight:1.55 }}>{a.pullquote}</p>
            <cite style={{ fontSize:12,color:"rgba(26,26,26,0.45)",marginTop:8,display:"block",fontStyle:"normal" }}>— Tara & Sushila Thapa</cite>
          </blockquote>
        </div>
      </div>
    </section>
  )
}
