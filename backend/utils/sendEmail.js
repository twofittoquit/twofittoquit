import { Resend } from 'resend'

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null

const escapeHtml = (v = '') =>
  String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))

export async function sendWelcomeEmail({ to, name, email, password, loginUrl }) {
  if (!resend) {
    console.warn('RESEND_API_KEY is not configured. Welcome email skipped.')
    if (process.env.NODE_ENV !== 'production') {
      console.log(`[dev] Login for ${email}: ${password}`)
    }
    return { id: 'skipped' }
  }

  const from = process.env.EMAIL_FROM || 'Two Fit to Quit <onboarding@resend.dev>'
  const whatsapp = process.env.WHATSAPP_GROUP_LINK

  const { data, error } = await resend.emails.send({
    from,
    to,
    subject: 'Your course access is ready — Two Fit to Quit',
    html: `
      <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;background:#FAF7F2;color:#2B2118;padding:36px;border-radius:16px;border:1px solid #EADFD0;">
        <h2 style="color:#DC6428;font-size:24px;margin:0 0 8px;">Welcome, ${escapeHtml(name)}!</h2>
        <p style="color:#6B5D50;margin:0 0 24px;">Your payment was successful. Here are your login details:</p>
        <div style="background:#FFFFFF;border:1px solid #EADFD0;border-radius:10px;padding:22px;margin:0 0 24px;">
          <p style="margin:0 0 4px;color:#8A7B6D;font-size:12px;text-transform:uppercase;letter-spacing:1px;">Login Email</p>
          <p style="margin:0 0 16px;font-size:16px;font-weight:600;">${escapeHtml(email)}</p>
          <p style="margin:0 0 4px;color:#8A7B6D;font-size:12px;text-transform:uppercase;letter-spacing:1px;">Password</p>
          <p style="margin:0;font-size:16px;font-weight:600;">${escapeHtml(password)}</p>
        </div>
        <a href="${escapeHtml(loginUrl)}" style="display:block;text-align:center;background:#DC6428;color:#FFFFFF;padding:14px 32px;border-radius:8px;font-weight:700;text-decoration:none;font-size:15px;margin:0 0 24px;">Open your course</a>
        ${whatsapp ? `<div style="background:#FFFFFF;border:1px solid #EADFD0;border-radius:8px;padding:16px;margin:0 0 24px;">
          <p style="margin:0 0 8px;color:#6B5D50;font-size:13px;">Join our WhatsApp group for updates and live session links:</p>
          <a href="${escapeHtml(whatsapp)}" style="color:#DC6428;font-weight:600;font-size:14px;">Join the WhatsApp group</a>
        </div>` : ''}
        <p style="margin:0;color:#8A7B6D;font-size:12px;line-height:1.6;">Please do not share your login details with anyone. Your account works on one device at a time.</p>
      </div>
    `,
  })

  if (error) {
    console.error('Resend error:', error)
    throw new Error(error.message)
  }
  return data
}
