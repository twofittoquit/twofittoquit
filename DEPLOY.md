# Two Fit to Quit - Deploy Guide

Order matters: backend first, then the three frontends, then go back and fix the URLs.

## Production values for twofittoquit.in

| App | Address |
|---|---|
| Landing | `https://twofittoquit.in` (and `www`) |
| Dashboard | `https://learn.twofittoquit.in` |
| Admin | `https://admin.twofittoquit.in` |
| Backend | `https://api.twofittoquit.in` |

Backend (Render):
```
NODE_ENV=production
CLIENT_URL=https://twofittoquit.in
DASHBOARD_URL=https://learn.twofittoquit.in
ADMIN_URL=https://admin.twofittoquit.in
EMAIL_FROM=Two Fit to Quit <noreply@twofittoquit.in>
```

Landing (Vercel):
```
VITE_BACKEND_URL=https://api.twofittoquit.in
VITE_DASHBOARD_URL=https://learn.twofittoquit.in
VITE_SITE_URL=https://twofittoquit.in
```

Dashboard (Vercel):
```
VITE_BACKEND_URL=https://api.twofittoquit.in
VITE_LANDING_URL=https://twofittoquit.in
```

Admin (Vercel):
```
VITE_BACKEND_URL=https://api.twofittoquit.in
```

Razorpay webhook URL: `https://api.twofittoquit.in/api/payment/webhook`

## 1. Firebase (one time)
1. Authentication -> Sign-in method -> enable Email/Password. Turn OFF any public sign-up.
2. Firestore -> Rules -> paste the contents of `firestore.rules` (deny-all, backend uses Admin SDK) and Publish.
3. Authentication -> Users -> Add user (the admin email + password). Copy its UID.
4. Firestore -> create collection `admins`, document ID = that UID, field `role` = `superadmin`.
5. Project settings -> Service accounts -> Generate new private key. Use project_id, client_email, private_key in the backend env.

## 2. Backend on Render (Web Service)
- Root directory: `backend`, build `npm install`, start `node server.js`.
- Set every variable from `backend/.env.example`:
  - `NODE_ENV=production`
  - `CLIENT_URL`, `DASHBOARD_URL`, `ADMIN_URL` = the final Vercel URLs (no trailing slash). These are the CORS allow-list, so a wrong value blocks the site.
  - `FIREBASE_PRIVATE_KEY` paste with the `\n` characters as they are, inside double quotes.
  - `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`
  - `RESEND_API_KEY`, `EMAIL_FROM` (a verified sender on your domain)
  - `BUNNY_LIBRARY_ID`, `BUNNY_STREAM_API_KEY`
  - `WHATSAPP_GROUP_LINK` (optional)
- Check `https://<backend>/health` returns OK.

## 3. Frontends on Vercel (3 separate projects)
Each project: set Root Directory, framework Vite, build `npm run build`, output `dist`. Set env vars from the `.env.example` in each folder. Add a SPA rewrite so deep links work (`vercel.json` with `{"rewrites":[{"source":"/(.*)","destination":"/"}]}` in each folder).

| Project | Root | Key variables |
|---|---|---|
| Landing | `landing` | `VITE_BACKEND_URL`, `VITE_RAZORPAY_KEY_ID`, `VITE_DASHBOARD_URL`, `VITE_SITE_URL` |
| Dashboard | `dashboard` | `VITE_BACKEND_URL`, `VITE_LANDING_URL`, `VITE_WHATSAPP_NUMBER`, all `VITE_FIREBASE_*` |
| Admin | `admin` | `VITE_BACKEND_URL`, all `VITE_FIREBASE_*` |

After the three URLs exist, put them in Render env (`CLIENT_URL`, `DASHBOARD_URL`, `ADMIN_URL`) and redeploy the backend. Vite variables are baked in at build time, so redeploy a frontend after changing its variables.

## 4. Razorpay
1. Activate the account. It needs the live links: `/privacy`, `/terms`, `/refund` on the landing domain (already built).
2. Settings -> API keys (Live) -> put the key id in Render and in landing `VITE_RAZORPAY_KEY_ID`.
3. Settings -> Webhooks -> add `https://<backend>/api/payment/webhook`, event `payment.captured`, set a secret and use the same value for `RAZORPAY_WEBHOOK_SECRET`.

## 5. Resend
Add and verify your domain (DNS records), create an API key, set `EMAIL_FROM` like `Two Fit to Quit <noreply@yourdomain.com>`. Without a verified domain, mails only reach your own address.

## 6. Bunny Stream
Create a Stream library, copy Library ID and the library API key. In the library settings add your dashboard domain to Allowed Referrers so videos only play there.

## 7. UptimeRobot
Add an HTTP monitor on `https://<backend>/health` every 5 minutes, so the free Render instance does not sleep.

## 8. First run checklist
1. Open the admin site, log in, go to Settings: course name, price, access days, WhatsApp, Instagram, YouTube, email, hero video link, refund days.
2. Create the course, add chapters and lessons, then Publish it. A course must be published before the first enrollment.
3. Make a real Rs 1 test purchase (set the price to 1 temporarily). Check: success page, welcome email, dashboard login, video plays, admin shows the student and payment.
4. Set the real price back.

## Local run
`npm install` then `npm run dev` in each of `backend` (5000), `landing` (5173), `dashboard` (5174), `admin` (5175).

## Notes
- Landing needs `VITE_SITE_URL` set to the real domain on Vercel, otherwise canonical links and the sitemap are skipped.
- `reset-users.js` in the backend is a maintenance script. Do not run it on production unless you want every student's progress reset.
