import fs from "fs"
import path from "path"
import { fileURLToPath } from "url"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")

function fromEnvFile() {
  for (const f of [".env.production", ".env"]) {
    try {
      const m = fs.readFileSync(path.join(root, f), "utf8").match(/^VITE_SITE_URL=(.*)$/m)
      if (m && m[1].trim()) return m[1].trim()
    } catch {}
  }
  return ""
}

const site = (process.env.VITE_SITE_URL || fromEnvFile() || "").replace(/\/$/, "")
const pub = path.join(root, "public")
const pages = ["/", "/privacy", "/terms", "/refund"]
const day = new Date().toISOString().slice(0, 10)

if (!site || /localhost|127\.0\.0\.1/.test(site)) {
  fs.writeFileSync(path.join(pub, "robots.txt"), "User-agent: *\nAllow: /\n")
  try { fs.unlinkSync(path.join(pub, "sitemap.xml")) } catch {}
  console.log("seo: no public VITE_SITE_URL, skipped sitemap")
} else {
  const urls = pages.map(p => `  <url><loc>${site}${p === "/" ? "/" : p}</loc><lastmod>${day}</lastmod><priority>${p === "/" ? "1.0" : "0.3"}</priority></url>`).join("\n")
  fs.writeFileSync(path.join(pub, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`)
  fs.writeFileSync(path.join(pub, "robots.txt"), `User-agent: *\nAllow: /\nDisallow: /success\n\nSitemap: ${site}/sitemap.xml\n`)
  console.log("seo: sitemap and robots written for", site)
}
