import { useEffect } from "react"
import { Link } from "react-router-dom"
import useSettings from "../hooks/useSettings"
import data from "../data/data"
import useSeo from "../hooks/useSeo"

const BRAND = "Two Fit to Quit"
const UPDATED = "26 December 2026"

function build(kind, cfg) {
  const email = cfg.email || data.brand.email
  const days = parseInt(cfg.accessDays) > 0 ? parseInt(cfg.accessDays) : 30
  const refund = parseInt(cfg.refundDays) >= 0 && cfg.refundDays !== "" && cfg.refundDays != null ? parseInt(cfg.refundDays) : 7
  const course = cfg.courseName || "our online course"
  const contact = ["If you have any questions, write to us at ", email, "."]

  if (kind === "privacy") return {
    title: "Privacy Policy",
    intro: `${BRAND} ("we", "us") respects your privacy. This page explains what we collect when you visit our website or buy ${course}, and how we use it.`,
    sections: [
      ["What we collect", ["Your name, email address and mobile number, which you enter in the enrollment form.", "Payment status and payment ID from Razorpay. We never see or store your card, UPI or bank details; they are handled by Razorpay.", "Basic usage data inside the student dashboard, such as which lessons you have completed."]],
      ["How we use it", ["To create your student account and send your login details by email.", "To give you access to the course for the access period you purchased.", "To contact you about your enrollment, updates, or support requests.", "To prevent misuse, such as sharing of accounts or copying of course videos."]],
      ["Who we share it with", ["Razorpay (payments), Resend (emails), Bunny.net (video hosting) and Google Firebase (account and data storage). They process data only to provide their service to us.", "We do not sell your personal information to anyone."]],
      ["Your choices", ["You can ask us to correct or delete your data at any time by emailing us. Deleting your data also ends your course access.", "You can unsubscribe from non-essential messages whenever you want."]],
      ["Security", ["Data is stored with industry-standard providers and transferred over HTTPS. No system is perfectly secure, but we take reasonable steps to protect your information."]],
      ["Contact", [contact.join("")]],
    ],
  }
  if (kind === "terms") return {
    title: "Terms and Conditions",
    intro: `By buying or using ${course} from ${BRAND}, you agree to the terms below.`,
    sections: [
      ["The course", [`${course} is a self-paced online program of recorded videos and downloadable material, created by Tara and Sushila Thapa.`, "It is for general fitness education and is not medical advice. Please consult a doctor before starting any exercise program, especially if you have a health condition or injury. You run and train at your own risk."]],
      ["Access", [`Your purchase gives you access for ${days} days from the date of enrollment.`, "Access is personal to you. Your login must not be shared, and one account can be used on one device at a time.", "We may suspend access if we find account sharing or misuse."]],
      ["Content and copyright", ["All videos, documents and other material belong to us. You may watch them for your own learning only.", "You may not record, copy, download, resell, share or publish any part of the course."]],
      ["Pricing and payment", ["Prices are shown in Indian Rupees and may change from time to time. The price you see at checkout is the price you pay.", "Payments are processed securely by Razorpay."]],
      ["Refunds", ["Please read our Refund and Cancellation Policy."]],
      ["Changes", ["We may update these terms. The latest version will always be on this page."]],
      ["Contact", [contact.join("")]],
    ],
  }
  return {
    title: "Refund and Cancellation Policy",
    intro: `We want you to be happy with ${course}. This is how refunds and cancellations work.`,
    sections: [
      ["Refunds", refund > 0
        ? [`If the course is not right for you, you can request a refund within ${refund} days of purchase by emailing ${email} from the email address you enrolled with.`, "Please tell us your name, phone number and payment ID.", `Requests made after ${refund} days are not eligible for a refund.`]
        : ["Because the course is a digital product and access is given instantly after payment, we do not offer refunds once the purchase is complete.", "If you were charged but did not receive access, or were charged twice, contact us and we will fix it or refund the extra amount."]],
      ["How refunds are paid", ["Approved refunds go back to the original payment method through Razorpay.", "It usually takes 5 to 7 working days to show in your account, depending on your bank."]],
      ["Cancellation", ["Since this is a one-time purchase and not a subscription, there is nothing to cancel later. Your access simply ends after the access period."]],
      ["Payment problems", ["If money was deducted but you did not get your login email within a few minutes, check your spam folder and then contact us with your payment ID."]],
      ["Contact", [contact.join("")]],
    ],
  }
}

export default function Legal({ kind }) {
  const cfg = useSettings()
  const doc = build(kind, cfg)

  useSeo({ title: `${doc.title} | ${BRAND}`, description: doc.intro, path: `/${kind}` })

  useEffect(() => { window.scrollTo(0, 0) }, [kind])

  return (
    <main style={{ minHeight:"100vh", padding:"clamp(24px,5vw,56px) 20px 64px" }}>
      <div style={{ maxWidth:760, margin:"0 auto" }}>
        <Link to="/" style={{ fontFamily:"Cormorant Garamond,serif", fontSize:24, fontWeight:700, color:"#DC6428", textDecoration:"none" }}>{BRAND}</Link>
        <div style={{ background:"rgba(255,255,255,0.8)", border:"1px solid rgba(220,100,40,0.15)", borderRadius:24, padding:"clamp(22px,5vw,44px)", marginTop:20, boxShadow:"0 12px 40px rgba(0,0,0,0.05)" }}>
          <h1 style={{ fontFamily:"Cormorant Garamond,serif", fontSize:"clamp(2rem,7vw,2.8rem)", fontWeight:700, color:"#1a1a1a", lineHeight:1.1 }}>{doc.title}</h1>
          <p style={{ fontSize:13, color:"rgba(26,26,26,0.45)", margin:"8px 0 20px" }}>Last updated: {UPDATED}</p>
          <p style={{ fontSize:16, lineHeight:1.7, color:"rgba(26,26,26,0.75)" }}>{doc.intro}</p>
          {doc.sections.map(([h, items]) => (
            <section key={h} style={{ marginTop:28 }}>
              <h2 style={{ fontFamily:"Cormorant Garamond,serif", fontSize:24, fontWeight:700, color:"#1a1a1a", marginBottom:10 }}>{h}</h2>
              {items.length === 1
                ? <p style={{ fontSize:15, lineHeight:1.7, color:"rgba(26,26,26,0.7)" }}>{items[0]}</p>
                : <ul style={{ paddingLeft:20, display:"flex", flexDirection:"column", gap:8 }}>
                    {items.map(t => <li key={t} style={{ fontSize:15, lineHeight:1.7, color:"rgba(26,26,26,0.7)" }}>{t}</li>)}
                  </ul>}
            </section>
          ))}
        </div>
        <div style={{ display:"flex", gap:18, flexWrap:"wrap", justifyContent:"center", marginTop:24, fontSize:13 }}>
          <Link to="/privacy" style={{ color:"#DC6428" }}>Privacy</Link>
          <Link to="/terms" style={{ color:"#DC6428" }}>Terms</Link>
          <Link to="/refund" style={{ color:"#DC6428" }}>Refunds</Link>
          <Link to="/" style={{ color:"#DC6428" }}>Home</Link>
        </div>
      </div>
    </main>
  )
}
