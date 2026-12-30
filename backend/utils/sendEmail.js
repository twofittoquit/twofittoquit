import { Resend } from 'resend'
import { getSettings } from './settings.js'

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null

const escapeHtml = (v = '') =>
  String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))

export const formatDate = (d) => {
  if (!d) return ''
  const date = new Date(d)
  if (isNaN(date)) return ''
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' })
}

export function buildEmail({ kind = 'welcome', name, email, password, loginUrl, accessUntil, whatsapp }) {
  const isReset = kind === 'reset'
  const first = escapeHtml(String(name || '').trim().split(/\s+/)[0] || 'there')
  const subject = isReset ? 'Your new password for Two Fit to Quit' : 'Your Two Fit to Quit login is ready'
  const heading = isReset ? 'Your password was reset' : `Welcome, ${first}`
  const lead = isReset
    ? 'Your password was reset. Use the new details below to log in.'
    : 'Your payment is confirmed and your course is unlocked. Here is how to get in.'
  const preheader = isReset ? 'Your new password is inside.' : 'Your login details and course link are inside.'
  const until = formatDate(accessUntil)
  const url = escapeHtml(loginUrl)

  const step = (n, text) => `
    <tr>
      <td width="34" valign="top" style="padding:0 0 12px 0;">
        <div style="width:26px;height:26px;border-radius:13px;background:#FCE9DC;color:#DC6428;font-weight:700;font-size:13px;line-height:26px;text-align:center;">${n}</div>
      </td>
      <td valign="top" style="padding:3px 0 12px 0;font-size:14px;line-height:1.5;color:#4A3D31;">${text}</td>
    </tr>`

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light only">
<title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;padding:0;background:#F4EDE4;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${preheader}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F4EDE4;">
  <tr>
    <td align="center" style="padding:28px 14px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:580px;background:#FFFFFF;border-radius:20px;overflow:hidden;border:1px solid #EADFD0;">
        <tr>
          <td align="center" style="background:#DC6428;background-image:linear-gradient(135deg,#F2A96E 0%,#DC6428 100%);padding:30px 24px;">
            <div style="font-family:Georgia,'Times New Roman',serif;font-size:28px;font-weight:700;color:#FFFFFF;letter-spacing:0.3px;">Two Fit to Quit</div>
            <div style="font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#FFE9D9;letter-spacing:2px;text-transform:uppercase;margin-top:6px;">Tara &amp; Sushila Thapa</div>
          </td>
        </tr>
        <tr>
          <td style="padding:34px 30px 8px 30px;font-family:Arial,Helvetica,sans-serif;">
            <h1 style="margin:0 0 10px 0;font-family:Georgia,'Times New Roman',serif;font-size:28px;line-height:1.2;color:#2B2118;">${heading}</h1>
            <p style="margin:0 0 24px 0;font-size:15px;line-height:1.6;color:#6B5D50;">${lead}</p>

            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#FBF6EF;border:1px solid #EADFD0;border-radius:14px;">
              <tr>
                <td style="padding:22px 22px 6px 22px;">
                  <div style="font-size:11px;letter-spacing:1.5px;text-transform:uppercase;color:#8A7B6D;margin-bottom:4px;">Login email</div>
                  <div style="font-size:16px;font-weight:700;color:#2B2118;word-break:break-all;">${escapeHtml(email)}</div>
                </td>
              </tr>
              <tr>
                <td style="padding:14px 22px 22px 22px;">
                  <div style="font-size:11px;letter-spacing:1.5px;text-transform:uppercase;color:#8A7B6D;margin-bottom:6px;">Password</div>
                  <div style="display:inline-block;background:#FFFFFF;border:1px dashed #DC6428;border-radius:8px;padding:10px 14px;font-family:'Courier New',Courier,monospace;font-size:18px;font-weight:700;letter-spacing:1px;color:#2B2118;word-break:break-all;">${escapeHtml(password)}</div>
                </td>
              </tr>
              ${until ? `<tr>
                <td style="padding:0 22px 20px 22px;">
                  <div style="border-top:1px solid #EADFD0;padding-top:14px;font-size:13px;color:#6B5D50;">Your access is valid until <strong style="color:#2B2118;">${until}</strong></div>
                </td>
              </tr>` : ''}
            </table>

            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:28px 0 8px 0;">
              <tr>
                <td align="center">
                  <a href="${url}" style="display:inline-block;background:#DC6428;color:#FFFFFF;font-family:Arial,Helvetica,sans-serif;font-size:16px;font-weight:700;text-decoration:none;padding:16px 38px;border-radius:999px;">Login to your course</a>
                </td>
              </tr>
              <tr>
                <td align="center" style="padding-top:12px;font-size:12px;color:#8A7B6D;">Or open: <a href="${url}" style="color:#DC6428;text-decoration:none;word-break:break-all;">${url}</a></td>
              </tr>
            </table>
          </td>
        </tr>

        <tr>
          <td style="padding:18px 30px 6px 30px;font-family:Arial,Helvetica,sans-serif;">
            <div style="font-size:13px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:#DC6428;margin-bottom:14px;">How to start</div>
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
              ${step(1, 'Click the button above and log in with the email and password shown.')}
              ${step(2, 'Open <strong>My Courses</strong> and start with the first lesson.')}
              ${step(3, 'You can change your password any time from <strong>Profile</strong>.')}
            </table>
          </td>
        </tr>

        ${whatsapp ? `<tr>
          <td style="padding:10px 30px 4px 30px;font-family:Arial,Helvetica,sans-serif;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#FFF4EA;border:1px solid #F6D9C2;border-radius:12px;">
              <tr>
                <td style="padding:16px 18px;font-size:14px;line-height:1.5;color:#4A3D31;">
                  Join the community for updates and live session links.<br>
                  <a href="${escapeHtml(whatsapp)}" style="color:#DC6428;font-weight:700;text-decoration:none;">Join the WhatsApp group</a>
                </td>
              </tr>
            </table>
          </td>
        </tr>` : ''}

        <tr>
          <td style="padding:22px 30px 30px 30px;font-family:Arial,Helvetica,sans-serif;">
            <p style="margin:0 0 8px 0;font-size:12px;line-height:1.6;color:#8A7B6D;">Please keep these details private. Your account works on one device at a time, so logging in on a new device signs you out of the old one.</p>
            <p style="margin:0;font-size:12px;line-height:1.6;color:#A39384;">This is an automated email, please do not reply. If you need help, use the Support page inside your dashboard.</p>
          </td>
        </tr>
      </table>
      <div style="font-family:Arial,Helvetica,sans-serif;font-size:11px;color:#A39384;padding:16px 0 0 0;">Two Fit to Quit</div>
    </td>
  </tr>
</table>
</body>
</html>`

  const text = [
    heading,
    '',
    lead,
    '',
    `Login email: ${email}`,
    `Password: ${password}`,
    until ? `Access valid until: ${until}` : '',
    '',
    `Login: ${loginUrl}`,
    whatsapp ? `WhatsApp group: ${whatsapp}` : '',
    '',
    'Please keep these details private. This is an automated email, please do not reply.',
  ].filter((l, i, a) => l !== '' || a[i - 1] !== '').join('\n')

  return { subject, html, text }
}

export async function sendWelcomeEmail({ to, name, email, password, loginUrl, accessUntil, kind = 'welcome' }) {
  if (!resend) {
    console.warn('RESEND_API_KEY is not configured. Email skipped.')
    if (process.env.NODE_ENV !== 'production') {
      console.log(`[dev] Login for ${email}: ${password}`)
    }
    return { id: 'skipped' }
  }

  const from = process.env.EMAIL_FROM || 'Two Fit to Quit <onboarding@resend.dev>'
  const whatsapp = (await getSettings()).whatsappGroupLink
  const { subject, html, text } = buildEmail({ kind, name, email, password, loginUrl, accessUntil, whatsapp })

  const { data, error } = await resend.emails.send({ from, to, subject, html, text })

  if (error) {
    console.error('Resend error:', error)
    throw new Error(error.message)
  }
  return data
}
