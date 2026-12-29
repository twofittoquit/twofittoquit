# Backend

Express API (ES modules) for Two Fit to Quit. Talks to Firebase (Auth and Firestore through the Admin SDK), Razorpay, Resend and Bunny Stream.

## Run

```
npm install
npm run dev
npm start
```

Copy `.env.example` to `.env`. Health check: `GET /health`.

## Environment

| Variable | Purpose |
|---|---|
| `PORT` | Server port (5000) |
| `NODE_ENV` | Set `production` on Render |
| `CLIENT_URL`, `DASHBOARD_URL`, `ADMIN_URL` | Allowed origins (CORS) and email links. No trailing slash |
| `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY` | Firebase Admin credentials |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` | Payments |
| `RESEND_API_KEY`, `EMAIL_FROM` | Welcome and reset emails |
| `BUNNY_LIBRARY_ID`, `BUNNY_STREAM_API_KEY` | Video upload signing and playback |
| `PRICE_COURSE`, `ACCESS_DAYS` | Fallback defaults only. Real values live in admin Settings |
| `WHATSAPP_GROUP_LINK` | Optional fallback for the community link |

## API

Public
- `GET /health`
- `GET /api/settings`
- `POST /api/payment/save-lead`, `POST /api/payment/create-order`, `POST /api/payment/verify`
- `POST /api/payment/webhook` (Razorpay, signature checked)

Student (Firebase ID token)
- `GET /api/auth/me`, `POST /api/auth/session`, `DELETE /api/auth/session`, `POST /api/auth/progress`
- `GET /api/courses/mine`
- `GET /api/video/bunny-url/:videoId`

Admin (token and `admins` document)
- `GET /api/auth/admin-check`, `POST /api/auth/add-student`, `DELETE /api/auth/user/:uid`
- `GET|POST|PUT|PATCH|DELETE /api/courses...` (create, edit, publish, chapters, delete)
- `GET /api/students`, `PATCH /:id/access`, `POST /:id/extend`, `POST /:id/reset-password`, `DELETE /:id`
- `GET /api/leads`, `GET /api/stats/usage`
- `POST /api/settings`
- `POST /api/upload/bunny-video`, `DELETE /api/upload/bunny-video/:videoId`
- `POST /api/email/send-welcome`

## Code map

- `routes/` one file per area
- `middleware/` `authMiddleware`, `adminMiddleware`, `rateLimit` (in memory, per instance)
- `utils/enroll.js` fulfilment after payment (idempotent through a `payments/<id>` lock document)
- `utils/validate.js` name, phone and email validation (typo map, disposable list, MX lookup)
- `utils/attribution.js` cleans lead source fields
- `utils/settings.js` Firestore `config/settings` with defaults
- `utils/sendEmail.js` Resend templates
- `reset-users.js` maintenance script that resets progress for all students. Run only on purpose.

## Firestore collections

`users`, `courses`, `admins`, `leads`, `payments`, `config/settings`.

## Notes

- Rate limits: leads 6 per 10 min per IP, 3 per 10 min per email, orders 10, verify 20, whole API 600 per 15 min.
- The limiter is in memory, so it resets when the server restarts.
