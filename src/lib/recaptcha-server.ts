// Server-side reCAPTCHA v3 verification.

const MIN_SCORE = Number(process.env.RECAPTCHA_MIN_SCORE ?? 0.5);

export type RecaptchaResult = { ok: true } | { ok: false; reason: string };

export async function verifyRecaptcha(token: unknown, expectedAction: string, ip?: string | null): Promise<RecaptchaResult> {
  const secret = process.env.RECAPTCHA_SECRET_KEY;
  if (!secret) {
    // Not configured: allow, but make it visible in logs so it isn't forgotten in production.
    if (process.env.NODE_ENV === 'production') console.warn('RECAPTCHA_SECRET_KEY is not set — form submissions are not being verified.');
    return { ok: true };
  }
  if (typeof token !== 'string' || !token) return { ok: false, reason: 'missing-token' };

  try {
    const body = new URLSearchParams({ secret, response: token });
    if (ip) body.set('remoteip', ip);
    const res = await fetch('https://www.google.com/recaptcha/api/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
      cache: 'no-store',
    });
    const data = (await res.json()) as { success: boolean; score?: number; action?: string; 'error-codes'?: string[] };
    if (!data.success) return { ok: false, reason: (data['error-codes'] || ['failed']).join(',') };
    if (data.action && data.action !== expectedAction) return { ok: false, reason: 'action-mismatch' };
    if (typeof data.score === 'number' && data.score < MIN_SCORE) return { ok: false, reason: `low-score:${data.score}` };
    return { ok: true };
  } catch (err) {
    console.error('reCAPTCHA verification error:', err);
    return { ok: false, reason: 'verify-error' };
  }
}

export const clientIp = (req: Request) => req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || null;

export const RECAPTCHA_FAIL_MESSAGE =
  'We couldn’t confirm you’re not a robot. Please refresh the page and try again, or email hello@shedfactory.co.';
