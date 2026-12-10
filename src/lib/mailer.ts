import nodemailer from 'nodemailer';

// SMTP settings come from the environment (Hostinger by default). If SMTP_USER or SMTP_PASS
// is missing, emails are skipped and callers are told, so the site still works without them.
const g = globalThis as unknown as { _mailer?: nodemailer.Transporter };

export const mailEnabled = () => Boolean(process.env.SMTP_USER && process.env.SMTP_PASS);

function transporter() {
  if (!g._mailer) {
    const port = Number(process.env.SMTP_PORT || 465);
    g._mailer = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.hostinger.com',
      port,
      secure: port === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
  }
  return g._mailer;
}

export async function sendMail(opts: { to: string; subject: string; html: string; text: string; replyTo?: string }) {
  if (!mailEnabled()) return { sent: false, reason: 'SMTP is not configured' };
  try {
    await transporter().sendMail({
      from: process.env.MAIL_FROM || `Shedfactory <${process.env.SMTP_USER}>`,
      replyTo: opts.replyTo || process.env.MAIL_REPLY_TO || 'stanley@shedfactory.co',
      ...opts,
    });
    return { sent: true as const };
  } catch (err) {
    console.error('Email failed:', err);
    return { sent: false, reason: 'send failed' };
  }
}

export const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
