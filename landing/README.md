# Landing

Public sales page for Two Fit to Quit. React and Vite, inline styles with a small global stylesheet.

## Run

```
npm install
npm run dev
npm run build
```

`npm run build` first runs `scripts/seo.mjs`, which writes `public/sitemap.xml` and `public/robots.txt` from `VITE_SITE_URL`. With a localhost or empty URL it skips the sitemap.

## Environment

| Variable | Purpose |
|---|---|
| `VITE_BACKEND_URL` | API base URL |
| `VITE_RAZORPAY_KEY_ID` | Razorpay public key |
| `VITE_DASHBOARD_URL` | Student login link used after payment |
| `VITE_SITE_URL` | Public domain, used for canonical, Open Graph and sitemap |

## Pages

- `/` sales page
- `/success` shown after payment (noindex)
- `/privacy`, `/terms`, `/refund` policy pages, filled from admin Settings
- any other path shows a 404 page (noindex)

## Where things come from

- Texts, FAQ, modules and images: `src/data/data.js`
- Price, access days, contact, social links, hero video, refund window: admin Settings (`/api/settings`), read by `src/hooks/useSettings.js`
- Lead source: `src/utils/tracking.js` stores the first source (UTM, referrer, gclid, fbclid) in localStorage and sends it with the lead
- SEO tags and JSON-LD: `src/hooks/useSeo.js`
- Images live in `public/`. `.webp` files are used on the site. The `.jpg` copies are the originals.

## Tracking links

Use these in bios and ads:

```
https://your-domain/?utm_source=instagram&utm_medium=bio
https://your-domain/?utm_source=youtube&utm_medium=description
https://your-domain/?utm_source=google&utm_medium=paid&utm_campaign=launch
```

## Design rules

Light warm theme, orange `#DC6428`, Cormorant Garamond and Inter. No emojis in the UI, icons are SVG.
