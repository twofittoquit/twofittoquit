import data from "../data/data"

export const openEnroll = () => window.dispatchEvent(new Event("open-enroll"))

export default function CtaButton({ block = false, small = false, label }) {
  return (
    <span className={`cta-wrap${block ? " cta-block" : ""}`}>
      <button type="button" className={`cta-btn${small ? " cta-sm" : ""}`} onClick={openEnroll}>
        <span>{label || data.cta}</span>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
      </button>
    </span>
  )
}
