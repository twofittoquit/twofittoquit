import { getAttribution } from "../utils/tracking"
import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000"
const RAZORPAY_KEY = import.meta.env.VITE_RAZORPAY_KEY_ID || ""

export default function EnrollForm({ onClose, settings, priceDisplay }) {
  const navigate = useNavigate()
  const [step, setStep] = useState("form")
  const [form, setForm] = useState({ name: "", email: "", phone: "" })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [formError, setFormError] = useState("")

  useEffect(() => {
    document.body.style.overflow = "hidden"
    return () => { document.body.style.overflow = "" }
  }, [])

  const validate = () => {
    const e = {}
    if (!form.name.trim()) e.name = "Name is required"
    const email = form.email.trim().toLowerCase()
    const typos = { "gmial.com":"gmail.com", "gmai.com":"gmail.com", "gamil.com":"gmail.com", "gmail.co":"gmail.com", "gmail.con":"gmail.com", "yahho.com":"yahoo.com", "yaho.com":"yahoo.com", "hotmial.com":"hotmail.com", "outlok.com":"outlook.com" }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) e.email = "Enter a valid email"
    else if (typos[email.split("@")[1]]) e.email = `Did you mean ${email.split("@")[0]}@${typos[email.split("@")[1]]}?`
    if (!/^[6-9]\d{9}$/.test(form.phone)) e.phone = "Enter a valid 10-digit mobile number"
    else if (new Set(form.phone).size <= 2 || "01234567890123456789".includes(form.phone) || "98765432109876543210".includes(form.phone)) e.phone = "Enter your real mobile number"
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleChange = (e) => {
    let value = e.target.value
    if (e.target.name === "phone") {
      value = value.replace(/\D/g, "")
      if (value.length > 10 && value.startsWith("91")) value = value.slice(2)
      value = value.slice(0, 10)
    }
    setForm(prev => ({ ...prev, [e.target.name]: value }))
    setErrors(prev => ({ ...prev, [e.target.name]: "" }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setFormError("")
    setLoading(true)

    try {
      const leadRes = await fetch(`${BACKEND_URL}/api/payment/save-lead`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: form.name, email: form.email, phone: form.phone, ...getAttribution() })
      })
      if (!leadRes.ok) {
        const leadData = await leadRes.json().catch(() => ({}))
        if (leadRes.status === 429) {
          setFormError(leadData.error || "Too many attempts. Please try again in a few minutes.")
        } else if (leadData.field) {
          setErrors(prev => ({ ...prev, [leadData.field]: leadData.error }))
        } else {
          setFormError(leadData.error || "Something went wrong. Please try again.")
        }
        setLoading(false)
        return
      }

      const orderRes = await fetch(`${BACKEND_URL}/api/payment/create-order`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: form.name, email: form.email, phone: form.phone })
      })
      const orderData = await orderRes.json().catch(() => ({}))

      if (!orderRes.ok && orderRes.status !== 500) {
        if (orderData.field) setErrors(prev => ({ ...prev, [orderData.field]: orderData.error }))
        else setFormError(orderData.error || "Something went wrong. Please try again.")
        setLoading(false)
        return
      }

      if (!orderData.success) {
        setStep("failed")
        setLoading(false)
        return
      }

      setLoading(false)

      const options = {
        key: RAZORPAY_KEY,
        amount: orderData.order.amount,
        currency: orderData.order.currency,
        name: "Two Fit to Quit",
        description: "Beginner Running Course",
        order_id: orderData.order.id,
        prefill: {
          name: form.name,
          email: form.email,
          contact: form.phone,
        },
        theme: { color: "#DC6428" },
        handler: async (response) => {
          setStep("verifying")
          try {
            const verifyRes = await fetch(`${BACKEND_URL}/api/payment/verify`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                name: form.name,
                email: form.email,
                phone: form.phone,
              })
            })
            const verifyData = await verifyRes.json()
            if (verifyData.success) {
              setStep("success")
              setTimeout(() => {
                navigate("/success", {
                  state: {
                    name: form.name,
                    whatsappLink: settings.whatsappGroupLink || "#",
                    dashboardUrl: import.meta.env.VITE_DASHBOARD_URL || "#",
                  }
                })
              }, 1500)
            } else {
              setStep("failed")
            }
          } catch {
            setStep("failed")
          }
        },
        modal: {
          ondismiss: () => {
            setStep("form")
            setLoading(false)
          }
        }
      }

      if (!window.Razorpay) {
        const script = document.createElement("script")
        script.src = "https://checkout.razorpay.com/v1/checkout.js"
        script.onload = () => { new window.Razorpay(options).open() }
        document.body.appendChild(script)
      } else {
        new window.Razorpay(options).open()
      }

    } catch {
      setStep("failed")
      setLoading(false)
    }
  }

  const overlayStyle = {
    position:"fixed", inset:0, zIndex:1000,
    background:"rgba(0,0,0,0.5)", backdropFilter:"blur(6px)",
    display:"flex", alignItems:"center", justifyContent:"center", padding:16,
    overflowY:"auto", paddingBottom:"calc(16px + env(safe-area-inset-bottom))"
  }

  const cardStyle = {
    background:"#fff", borderRadius:24, padding:"40px 36px",
    width:"100%", maxWidth:440, position:"relative", margin:"auto",
    boxShadow:"0 32px 80px rgba(0,0,0,0.2)"
  }

  const inputStyle = (err) => ({
    width:"100%", padding:"12px 16px",
    border:`1px solid ${err ? "#E24B4A" : "#EDE8E0"}`,
    borderRadius:10, fontSize:16, minHeight:48, outline:"none",
    fontFamily:"Inter,sans-serif", color:"#1a1a1a",
    background:"#FAF7F2", transition:"border-color 0.2s"
  })

  if (step === "verifying") return (
    <div style={overlayStyle}>
      <div style={{ ...cardStyle, textAlign:"center", padding:"60px 36px" }}>
        <div style={{ width:48, height:48, border:"3px solid #EDE8E0", borderTopColor:"#DC6428", borderRadius:"50%", animation:"spin 0.7s linear infinite", margin:"0 auto 20px" }} />
        <p style={{ fontFamily:"Cormorant Garamond,serif", fontSize:24, fontWeight:700, color:"#1a1a1a", marginBottom:8 }}>Verifying Payment</p>
        <p style={{ fontSize:14, color:"rgba(26,26,26,0.5)" }}>Please wait...</p>
      </div>
    </div>
  )

  if (step === "success") return (
    <div style={overlayStyle}>
      <div style={{ ...cardStyle, textAlign:"center", padding:"60px 36px" }}>
        <div style={{ width:64, height:64, borderRadius:"50%", background:"rgba(220,100,40,0.12)", display:"flex", alignItems:"center", justifyContent:"center", margin:"0 auto 20px" }}><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#DC6428" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg></div>
        <p style={{ fontFamily:"Cormorant Garamond,serif", fontSize:26, fontWeight:700, color:"#1a1a1a", marginBottom:8 }}>Payment Successful!</p>
        <p style={{ fontSize:14, color:"rgba(26,26,26,0.5)" }}>Redirecting you...</p>
      </div>
    </div>
  )

  if (step === "failed") return (
    <div style={overlayStyle}>
      <div style={{ ...cardStyle, textAlign:"center", padding:"60px 36px" }}>
        <div style={{ width:64, height:64, borderRadius:"50%", background:"rgba(226,75,74,0.1)", display:"flex", alignItems:"center", justifyContent:"center", margin:"0 auto 20px" }}><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#E24B4A" strokeWidth="2.4" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></div>
        <p style={{ fontFamily:"Cormorant Garamond,serif", fontSize:26, fontWeight:700, color:"#1a1a1a", marginBottom:8 }}>Payment Failed</p>
        <p style={{ fontSize:14, color:"rgba(26,26,26,0.5)", marginBottom:24 }}>Something went wrong. Please try again.</p>
        <button onClick={() => setStep("form")} style={{ background:"#DC6428", color:"#fff", fontWeight:700, fontSize:14, padding:"12px 28px", borderRadius:999, border:"none", cursor:"pointer" }}>
          Try Again
        </button>
      </div>
    </div>
  )

  return (
    <div style={overlayStyle} onClick={(e) => e.target === e.currentTarget && !form.name && !form.email && !form.phone && onClose()}>
      <div className="modal-card" style={cardStyle}>
        <button onClick={onClose} style={{ position:"absolute", top:16, right:16, background:"rgba(26,26,26,0.06)", border:"none", borderRadius:"50%", width:32, height:32, cursor:"pointer", fontSize:16, display:"flex", alignItems:"center", justifyContent:"center", color:"#1a1a1a" }}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>

        <h2 style={{ fontFamily:"Cormorant Garamond,serif", fontSize:28, fontWeight:700, color:"#1a1a1a", marginBottom:6 }}>Enroll Now</h2>
        <p style={{ fontSize:14, color:"rgba(26,26,26,0.5)", marginBottom:28 }}>Fill in your details to proceed to payment</p>

        <form onSubmit={handleSubmit} style={{ display:"flex", flexDirection:"column", gap:16 }}>
          <div>
            <label style={{ fontSize:13, fontWeight:500, color:"#555", display:"block", marginBottom:6 }}>Full Name</label>
            <input name="name" autoComplete="name" value={form.name} onChange={handleChange} placeholder="Tara Thapa" style={inputStyle(errors.name)} />
            {errors.name && <p style={{ fontSize:12, color:"#E24B4A", marginTop:4 }}>{errors.name}</p>}
          </div>

          <div>
            <label style={{ fontSize:13, fontWeight:500, color:"#555", display:"block", marginBottom:6 }}>Email Address</label>
            <input name="email" type="email" inputMode="email" autoComplete="email" value={form.email} onChange={handleChange} placeholder="tara@email.com" style={inputStyle(errors.email)} />
            {errors.email && <p style={{ fontSize:12, color:"#E24B4A", marginTop:4 }}>{errors.email}</p>}
          </div>

          <div>
            <label style={{ fontSize:13, fontWeight:500, color:"#555", display:"block", marginBottom:6 }}>Phone Number</label>
            <input name="phone" type="tel" inputMode="tel" autoComplete="tel" value={form.phone} onChange={handleChange} placeholder="10-digit mobile number" maxLength={10} style={inputStyle(errors.phone)} />
            {errors.phone && <p style={{ fontSize:12, color:"#E24B4A", marginTop:4 }}>{errors.phone}</p>}
          </div>

          <div style={{ background:"rgba(220,100,40,0.05)", border:"1px solid rgba(220,100,40,0.15)", borderRadius:12, padding:"14px 16px", display:"flex", justifyContent:"space-between", alignItems:"center", marginTop:4 }}>
            <span style={{ fontSize:14, color:"rgba(26,26,26,0.6)" }}>Total Amount</span>
            <span style={{ fontFamily:"Cormorant Garamond,serif", fontSize:24, fontWeight:700, color:"#1a1a1a" }}>{priceDisplay}</span>
          </div>

          {formError && <p role="alert" style={{ fontSize:13, color:"#E24B4A", textAlign:"center", margin:0 }}>{formError}</p>}

          <button type="submit" disabled={loading} className="glass-btn" style={{ width:"100%", fontWeight:700, fontSize:16, padding:"15px", minHeight:52, cursor: loading ? "not-allowed" : "pointer", opacity: loading ? 0.7 : 1, display:"flex", alignItems:"center", justifyContent:"center", gap:8, marginTop:4 }}>
            {loading ? (
              <>
                <span style={{ width:18, height:18, border:"2px solid rgba(255,255,255,0.3)", borderTopColor:"#fff", borderRadius:"50%", animation:"spin 0.7s linear infinite" }} />
                Processing...
              </>
            ) : "Proceed to Payment"}
          </button>

          <p style={{ fontSize:12, color:"rgba(26,26,26,0.35)", textAlign:"center" }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight:6, verticalAlign:"-1px" }}><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>Secure payment via Razorpay
          </p>
        </form>
      </div>
    </div>
  )
}
