# Student Dashboard

Portal where paying students log in, watch the course and track progress. React and Vite, CSS modules.

## Run

```
npm install
npm run dev
npm run build
```

## Environment

| Variable | Purpose |
|---|---|
| `VITE_BACKEND_URL` | API base URL |
| `VITE_LANDING_URL` | "Buy again" link when access has ended |
| `VITE_WHATSAPP_NUMBER` | Fallback support number (admin Settings number is used first) |
| `VITE_FIREBASE_*` | Firebase web config (Auth only) |

## Pages

- `/login` split layout with photos, 5 failed attempts lock the form for 60 seconds
- `/` home with progress
- `/courses` and `/courses/:courseId` course list and player
- `/support` WhatsApp and email from admin Settings, plus FAQ
- `/profile` details and password change

## How it works

- Login uses Firebase Auth. Every data call goes to the backend with the ID token. The app does not use Firestore directly.
- One active session per student. Logging in elsewhere signs the old session out.
- Videos play in a Bunny iframe with the student's name and email as a moving watermark. PDFs open from Google Drive preview links.
- Access ends on the expiry date set at enrollment (days come from admin Settings).
- Light by default. Dark mode toggle in the sidebar.
- `index.html` is `noindex` and `public/robots.txt` disallows everything.
