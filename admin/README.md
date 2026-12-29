# Admin Panel

Owner dashboard for courses, students, leads, analytics and site settings. React and Vite, CSS modules.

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
| `VITE_FIREBASE_*` | Firebase web config (Auth only) |

## Access

Log in with a Firebase Auth user that also has a document `admins/<uid>` (field `role: superadmin`). The backend checks this on every admin call.

## Sections

- **Dashboard** total students, courses, revenue and this month's enrollments
- **Courses** create, edit, publish (one published at a time), chapters and lessons. Videos upload straight to Bunny. PDFs are Google Drive share links.
- **Students** add a student (password is shown once and emailed), extend access, reset password, switch access, delete. Shows where each student came from.
- **Leads** every form submission with status and source, filter by status or source, CSV export
- **Analytics** active and expired students, revenue, and Bunny storage and traffic
- **Settings** course name, price, original price, access days, WhatsApp number and group link, Instagram, YouTube, email, hero video link, refund window

## Notes

- Light by default with an optional dark mode.
- `index.html` is `noindex` and `public/robots.txt` disallows everything.
