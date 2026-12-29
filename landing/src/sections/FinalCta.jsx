import data from "../data/data"
import CtaButton from "../components/CtaButton"

export default function FinalCta() {
  return (
    <section className="sec" style={{ padding:"80px 0", textAlign:"center" }}>
      <div className="wrap reveal" style={{ maxWidth:720, margin:"0 auto", padding:"0 48px" }}>
        <h2 style={{ fontFamily:"Cormorant Garamond,serif", fontSize:"clamp(2rem,6vw,3.4rem)", fontWeight:700, color:"#1a1a1a", lineHeight:1.1, marginBottom:16 }}>
          Your first run starts today.
        </h2>
        <p style={{ fontSize:16, color:"rgba(26,26,26,0.6)", lineHeight:1.75, marginBottom:28 }}>
          If we could start in our 50s, you can start now.
        </p>
        <CtaButton />
        <p className="cta-note">{data.ctaNote}</p>
      </div>
    </section>
  )
}
