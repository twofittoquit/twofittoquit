import { useEffect } from "react"
import { BrowserRouter, Routes, Route } from "react-router-dom"
import Navbar from "./sections/Navbar"
import Hero from "./sections/Hero"
import About from "./sections/About"
import Achievements from "./sections/Achievements"
import CourseInsights from "./sections/CourseInsights"
import Pricing from "./sections/Pricing"
import FAQ from "./sections/FAQ"
import Footer from "./sections/Footer"
import FinalCta from "./sections/FinalCta"
import StickyCta from "./components/StickyCta"
import CtaButton from "./components/CtaButton"
import data from "./data/data"
import useSeo, { SITE } from "./hooks/useSeo"
import useSettings from "./hooks/useSettings"
import Success from "./pages/Success"
import NotFound from "./pages/NotFound"
import Legal from "./pages/Legal"

const DEFAULT_TITLE = "Two Fit to Quit | Beginner Running Course by Tara & Sushila Thapa"
const DEFAULT_DESC = "Learn to run at any age. A beginner running course by Tara & Sushila Thapa, Fit India champions from Dehradun who started running in their 50s. Self-paced video lessons and a day-by-day plan."

function LandingPage() {
  const cfg = useSettings()
  const title = DEFAULT_TITLE
  const description = DEFAULT_DESC
  const price = Number(cfg.coursePrice) || undefined
  useSeo({
    title,
    description,
    path: "/",
    jsonLd: {
      "@context": "https://schema.org",
      "@graph": [
        { "@type": "Organization", name: "Two Fit to Quit", url: SITE, logo: `${SITE}/favicon.svg`, sameAs: [cfg.instagramUrl, cfg.youtubeUrl].filter(u => u && u.startsWith("http")) },
        {
          "@type": "Course",
          name: cfg.courseName || "Running Course for Beginners",
          description,
          provider: { "@type": "Organization", name: "Two Fit to Quit", sameAs: SITE },
          ...(price ? { offers: { "@type": "Offer", price, priceCurrency: "INR", availability: "https://schema.org/InStock", url: SITE } } : {}),
        },
        { "@type": "FAQPage", mainEntity: data.faq.map(f => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
      ],
    },
  })
  useEffect(() => {
    if (window.lucide) window.lucide.createIcons()
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add("visible"); obs.unobserve(e.target) }
      })
    }, { threshold: 0.1 })
    document.querySelectorAll(".reveal,.reveal-l,.reveal-r").forEach(el => obs.observe(el))
    const t = setTimeout(() => { if (window.lucide) window.lucide.createIcons() }, 500)
    return () => { obs.disconnect(); clearTimeout(t) }
  }, [])

  return (
    <main className="page-main" style={{ background:"transparent", minHeight:"100vh" }}>
      <Navbar />
      <Hero />
      <About />
      <Achievements />
      <section className="wrap" style={{ textAlign:"center", padding:"0 20px 60px" }}>
        <CtaButton />
        <p className="cta-note">{data.ctaNote}</p>
      </section>
      <CourseInsights />
      <Pricing />
      <FAQ />
      <FinalCta />
      <Footer />
      <StickyCta />
    </main>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/success" element={<Success />} />
        <Route path="/privacy" element={<Legal kind="privacy" />} />
        <Route path="/terms" element={<Legal kind="terms" />} />
        <Route path="/refund" element={<Legal kind="refund" />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  )
}
