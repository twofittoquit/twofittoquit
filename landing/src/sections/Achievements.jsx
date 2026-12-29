import data from "../data/data"

export default function Achievements() {
  const ac = data.achievements
  const allImages = [
    "/Image-9538.webp",
    "/Image-19739.webp",
    "/Image-53354.webp",
    "/Image-70025.webp",
    "/Image-86215.webp",
    "/Image-92467.webp",
    "/Image-9538.webp",
    "/Image-19739.webp",
    "/Image-53354.webp",
    "/Image-70025.webp",
    "/Image-86215.webp",
    "/Image-92467.webp",
  ]
  return (
    <section className="sec" style={{ background:"transparent", padding:"100px 0", overflow:"hidden" }}>
      <div className="wrap" style={{ maxWidth:1200, margin:"0 auto", padding:"0 48px", marginBottom:40 }}>
        <div className="reveal" style={{ display:"flex", alignItems:"center", gap:8, marginBottom:16 }}>
          <div style={{ width:24, height:2, background:"#DC6428", borderRadius:2 }} />
          <span style={{ fontSize:11, fontWeight:700, color:"#DC6428", letterSpacing:2.5, textTransform:"uppercase" }}>{ac.eyebrow}</span>
        </div>
        <h2 className="reveal" style={{ fontFamily:"Cormorant Garamond,serif", fontSize:"clamp(2.2rem,4vw,3.5rem)", fontWeight:700, color:"#1a1a1a", lineHeight:1.1, whiteSpace:"pre-line" }}>{ac.headline}</h2>
      </div>

      <div style={{ overflow:"hidden", paddingBottom:8 }}>
        <div className="marquee-img-track">
          {allImages.map((src, i) => (
            <div key={i} style={{ flexShrink:0, width:"min(240px, 56vw)", aspectRatio:"9/16", borderRadius:20, overflow:"hidden", marginRight:16, boxShadow:"0 16px 48px rgba(0,0,0,0.12)" }}>
              <img src={src} alt={`Tara and Sushila at a running event, photo ${(i % 6) + 1}`} loading="lazy" decoding="async" style={{ width:"100%", height:"100%", objectFit:"cover", display:"block" }} />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
