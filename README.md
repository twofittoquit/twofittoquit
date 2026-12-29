# Two Fit to Quit

Course-selling system for **Two Fit to Quit**, the running coaches Tara and Sushila Thapa (Dehradun), who started running in their 50s. A visitor lands on the sales page, pays, gets a login by email, and watches the course in a protected student portal. The owner manages everything from an admin panel.

## Apps

| Folder | What it is | Stack | Local port |
|---|---|---|---|
| `landing/` | Public sales page, enroll form, payment, policy pages | React, Vite | 5173 |
| `dashboard/` | Student portal (login, course player, profile, support) | React, Vite | 5174 |
| `admin/` | Admin panel (courses, students, leads, analytics, settings) | React, Vite | 5175 |
| `backend/` | REST API, payments, email, video signing | Node, Express | 5000 |

Each folder has its own README with details and its own `.env.example`.

## How it works

1. Visitor opens the landing page. Traffic source (UTM, referrer, ad click id) is remembered.
2. Enroll form is validated on the client and again on the server (name, phone, email with typo, disposable-domain and MX checks). The lead is saved with its source.
3. Backend creates a Razorpay order. The price always comes from the admin Settings, never from the browser.
4. After payment, the backend verifies the signature (and also handles the Razorpay webhook). A lock document in Firestore makes sure one payment is fulfilled only once.
5. The student account is created in Firebase Auth with a random password, access expiry is set from Settings, the lead is marked paid, and a welcome email is sent through Resend.
6. The student logs in to the dashboard. One active session per account. Videos play from Bunny Stream with the student's name and email as a watermark.
7. The admin sees leads (with source), students, progress and payments, and can extend access, reset a password or switch access off.

## Features

- Mobile-first landing page, sticky CTA, count-up stats, hero video from Settings, SEO (meta, canonical, JSON-LD, sitemap), privacy, terms and refund pages
- Razorpay payments with signature check, webhook, and amount check
- Lead source tracking (UTM, referrer, Google and Facebook click ids) on leads and students
- Rate limiting on every form endpoint, and a 60 second lock after 5 failed logins
- Course builder with chapters and lessons, one published course at a time, video upload straight to Bunny, PDFs through Google Drive links
- Access days, price, refund window, contact and social links, hero video all editable from admin Settings
- Light theme by default, optional dark mode in dashboard and admin

## Security model

- Frontends never talk to Firestore. All reads and writes go through the backend, which checks the Firebase ID token.
- `firestore.rules` denies all client access. The backend uses the Admin SDK.
- Admin routes check the `admins` collection.
- The Bunny API key stays on the server. The browser only gets a short-lived upload signature.
- Dashboard and admin are `noindex` and disallowed in robots.txt.

## Run locally

```
cd backend    && npm install && npm run dev
cd landing    && npm install && npm run dev
cd dashboard  && npm install && npm run dev
cd admin      && npm install && npm run dev
```

Copy each `.env.example` to `.env` and fill it. Without Razorpay, Resend and Bunny keys, the pages open and login works, but payment, email and video do not. With no Resend key, the backend prints new login details in its console during development.

## First-time setup

1. Create a Firebase project, enable Email/Password sign-in, turn off public sign-up.
2. Publish `firestore.rules`.
3. Create the admin user in Firebase Auth and add a document `admins/<uid>` with `role: superadmin`.
4. Start everything, open the admin, fill Settings, create a course and **publish** it.
5. Only then test an enrollment. A student gets the published course at the time of payment.

## Deploy

See [DEPLOY.md](DEPLOY.md): Render for the backend, Vercel for the three frontends, then Razorpay webhook, Resend domain, Bunny library and UptimeRobot.

## Structure

```
landing/     sales page, tracking, SEO, policy pages
dashboard/   student portal
admin/       admin panel
backend/     API (routes, middleware, utils, config)
firestore.rules
DEPLOY.md
```

## Before pushing to GitHub

- `.env` files are ignored. Only `.env.example` files are committed.
- Never commit the Firebase service account JSON, Razorpay secret, Resend key or Bunny key.
