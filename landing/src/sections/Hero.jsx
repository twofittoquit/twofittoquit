import data from "../data/data"
import CtaButton from "../components/CtaButton"
import CountUp from "../components/CountUp"
import useSettings from "../hooks/useSettings"
import GlassIcon from "../components/GlassIcon"

function parseVideo(url) {
  const u = (url || "").trim()
  if (!u) return null
  if (/iframe\.mediadelivery\.net\/(embed|play)\//.test(u)) return { iframe:true, src:u.replace("/play/","/embed/") }
  const yt = u.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/)
  if (yt) return { iframe:true, src:`https://www.youtube-nocookie.com/embed/${yt[1]}?rel=0` }
  return { iframe:false, src:u }
}

export default function Hero() {
  const h = data.hero
  const cfg = useSettings()
  const video = parseVideo(cfg.heroVideoUrl)
  return (
    <>
      <section className="hero-sec" style={{ minHeight:"100vh", background:"transparent", position:"relative", overflow:"hidden", display:"flex", alignItems:"center", paddingTop:100 }}>
        <div className="blob" style={{ width:600,height:600,background:"#F2A96E",opacity:0.18,top:-150,right:-80,animation:"float1 9s ease-in-out infinite" }} />
        <div className="blob" style={{ width:400,height:400,background:"#B8A4E8",opacity:0.14,bottom:-80,left:-100,animation:"float2 11s ease-in-out infinite" }} />
        <div className="blob" style={{ width:300,height:300,background:"#F5C9A0",opacity:0.14,top:"40%",right:"30%",animation:"float1 13s ease-in-out infinite" }} />

        <div className="hero-grid" style={{ maxWidth:1200, margin:"0 auto", padding:"60px 48px", display:"grid", gridTemplateColumns:"1fr 1fr", gap:64, alignItems:"center", width:"100%", position:"relative", zIndex:1 }}>
          <div className="hero-left" style={{ animation:"slideRight 0.9s ease both" }}>
            <div className="hero-badge" style={{ display:"inline-flex", alignItems:"center", gap:8, background:"rgba(255,255,255,0.75)", border:"1px solid rgba(220,100,40,0.2)", borderRadius:999, padding:"6px 16px", marginBottom:28, backdropFilter:"blur(12px)" }}>
              <span style={{ width:7,height:7,borderRadius:"50%",background:"#DC6428",display:"inline-block",animation:"pulse-dot 2s infinite" }} />
              <span style={{ fontSize:12,fontWeight:500,color:"#DC6428" }}>{h.eyebrow}</span>
            </div>
            <h1 className="hero-h1" style={{ fontFamily:"Cormorant Garamond,serif", fontSize:"clamp(2.6rem,9vw,5.8rem)", fontWeight:700, lineHeight:1.04, color:"#1a1a1a", marginBottom:22 }}>
              {h.line1}{" "}<br className="hero-br" />
              <span style={{ color:"#DC6428", fontStyle:"italic" }}>{h.line2}</span>
            </h1>
            <p className="hero-sub" style={{ fontSize:16, color:"rgba(26,26,26,0.6)", lineHeight:1.78, maxWidth:420, marginBottom:38 }}>{h.sub}</p>
            <div className="hero-cta" style={{ marginBottom:44 }}>
              <CtaButton />
              <p className="cta-note">{data.ctaNote}</p>
            </div>
            <div className="hero-stats" style={{ display:"flex", gap:36, borderTop:"1px solid rgba(26,26,26,0.08)", paddingTop:28 }}>
              {h.stats.map((s,i) => (
                <div key={i} style={{ display:"flex", alignItems:"center", gap:10 }}>
                  <GlassIcon name={s.lucide} size={42} />
                  <div>
                    <p style={{ fontFamily:"Cormorant Garamond,serif",fontSize:24,fontWeight:700,color:"#1a1a1a",lineHeight:1 }}><CountUp value={s.value} /></p>
                    <p style={{ fontSize:11,color:"rgba(26,26,26,0.45)",marginTop:2 }}>{s.label}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="hero-video" style={{ position:"relative", animation:"slideLeft 0.9s 0.2s ease both" }}>
            <div className="video-box" style={{ borderRadius:24,overflow:"hidden",boxShadow:"0 32px 80px rgba(0,0,0,0.14)",border:"2px solid rgba(255,255,255,0.9)",position:"relative",aspectRatio:"16/10",background:"linear-gradient(135deg,#E8E0F0,#F0E8D8)" }}>
              {video ? (
                video.iframe
                  ? <iframe src={video.src} title="Course introduction" loading="lazy" allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen style={{ position:"absolute", inset:0, width:"100%", height:"100%", border:0 }} />
                  : <video src={video.src} controls playsInline preload="metadata" style={{ position:"absolute", inset:0, width:"100%", height:"100%", objectFit:"cover", background:"#000" }} />
              ) : (
                <div style={{ position:"absolute",inset:0,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:16 }}>
                  <div style={{ cursor:"pointer", transition:"transform 0.3s" }}
                    onMouseEnter={e=>{ e.currentTarget.style.transform="scale(1.1)" }}
                    onMouseLeave={e=>{ e.currentTarget.style.transform="scale(1)" }}>
                    <GlassIcon name="play" size={84} iconSize={32} round variant="solid" />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <div style={{ overflow:"hidden", background:"rgba(220,100,40,0.08)", borderTop:"1px solid rgba(220,100,40,0.12)", borderBottom:"1px solid rgba(220,100,40,0.12)", padding:"14px 0" }}>
        <div className="marquee-track">
          {[
            { icon:"medal", text:"Fit India Champion" },
            { icon:"footprints", text:"Dehradun Marathon" },
            { icon:"cake", text:"59km Birthday Run" },
            { icon:"heart", text:"Pink Marathon Dehradun" },
            { icon:"mountain", text:"Adi Kailash Parikrama" },
            { icon:"flag", text:"Sarmang Full Marathon" },
            { icon:"users", text:"Women's Fitness Group" },
            { icon:"bike", text:"Sundays on Cycle — SAI" },
            { icon:"newspaper", text:"Economic Times Featured" },
            { icon:"newspaper", text:"India Today Featured" },
            { icon:"medal", text:"Fit India Champion" },
            { icon:"footprints", text:"Dehradun Marathon" },
            { icon:"cake", text:"59km Birthday Run" },
            { icon:"heart", text:"Pink Marathon Dehradun" },
            { icon:"mountain", text:"Adi Kailash Parikrama" },
            { icon:"flag", text:"Sarmang Full Marathon" },
            { icon:"users", text:"Women's Fitness Group" },
            { icon:"bike", text:"Sundays on Cycle — SAI" },
            { icon:"newspaper", text:"Economic Times Featured" },
            { icon:"newspaper", text:"India Today Featured" },
          ].map((item, i) => (
            <span key={i} style={{ display:"inline-flex", alignItems:"center", whiteSpace:"nowrap", fontSize:13, fontWeight:500, color:"#DC6428", padding:"0 28px", gap:10 }}>
              <GlassIcon name={item.icon} size={28} iconSize={13} />
              {item.text}
              <span style={{ width:5, height:5, borderRadius:"50%", background:"rgba(220,100,40,0.3)", marginLeft:4, display:"inline-block" }} />
            </span>
          ))}
        </div>
      </div>
    </>
  )
}
