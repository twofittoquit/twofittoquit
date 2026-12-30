const KEY = "tfq_attr"

const hostOf = (u) => {
  try { return new URL(u).hostname.replace(/^www\./, "") } catch { return "" }
}

const KNOWN = [
  [/(^|\.)google\./, "google", "organic"],
  [/(^|\.)(bing|duckduckgo|yahoo|ecosia)\./, "search", "organic"],
  [/instagram\.com$/, "instagram", "social"],
  [/youtube\.com$|youtu\.be$/, "youtube", "social"],
  [/facebook\.com$|fb\.com$|fb\.me$/, "facebook", "social"],
  [/(^|\.)wa\.me$|whatsapp\.com$/, "whatsapp", "social"],
  [/twitter\.com$|(^|\.)x\.com$|(^|\.)t\.co$/, "twitter", "social"],
  [/linkedin\.com$|lnkd\.in$/, "linkedin", "social"],
]

function read() {
  const p = new URLSearchParams(window.location.search)
  const utm = p.get("utm_source") || p.get("source") || p.get("ref")
  const ref = hostOf(document.referrer)
  const own = hostOf(window.location.href)
  const external = ref && ref !== own ? ref : ""
  let source = "", medium = ""

  if (utm) {
    source = utm
    medium = p.get("utm_medium") || "campaign"
  } else if (p.get("gclid")) {
    source = "google"; medium = "paid"
  } else if (p.get("fbclid")) {
    source = "facebook"; medium = "social"
  } else if (external) {
    const hit = KNOWN.find(([re]) => re.test(external))
    if (hit) { source = hit[1]; medium = hit[2] } else { source = external; medium = "referral" }
  }

  return {
    hasSignal: Boolean(source),
    value: {
      source: source || "direct",
      medium: medium || "none",
      campaign: p.get("utm_campaign") || "",
      referrer: external,
      landingPath: window.location.pathname,
    },
  }
}

export function captureAttribution() {
  try {
    const found = read()
    const saved = localStorage.getItem(KEY)
    if (found.hasSignal || !saved) localStorage.setItem(KEY, JSON.stringify(found.value))
  } catch {}
}

export function getAttribution() {
  try {
    const saved = localStorage.getItem(KEY)
    if (saved) return JSON.parse(saved)
  } catch {}
  return { source: "direct", medium: "none", campaign: "", referrer: "", landingPath: "/" }
}

export function trackVisit() {
  try {
    if (import.meta.env.DEV || navigator.webdriver) return
    if (sessionStorage.getItem("tfq_v")) return
    const base = import.meta.env.VITE_BACKEND_URL
    if (!base) return
    sessionStorage.setItem("tfq_v", "1")
    const a = getAttribution()
    fetch(`${base.replace(/\/+$/, "")}/api/track/visit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ source: a.source, medium: a.medium }),
      keepalive: true,
    }).catch(() => {})
  } catch {}
}

captureAttribution()
trackVisit()
