'use client';

// Google reCAPTCHA v3 (invisible). The script loads only when a form is first used,
// so pages stay fast. If no site key is configured, forms still work (verification is skipped).

declare global {
  interface Window {
    grecaptcha?: {
      ready: (cb: () => void) => void;
      execute: (siteKey: string, opts: { action: string }) => Promise<string>;
    };
  }
}

const SITE_KEY = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;
let loader: Promise<void> | null = null;

export function loadRecaptcha(): Promise<void> {
  if (!SITE_KEY || typeof window === 'undefined') return Promise.resolve();
  if (window.grecaptcha) return Promise.resolve();
  if (!loader) {
    loader = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = `https://www.google.com/recaptcha/api.js?render=${encodeURIComponent(SITE_KEY)}`;
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => {
        loader = null;
        reject(new Error('reCAPTCHA failed to load'));
      };
      document.head.appendChild(s);
    });
  }
  return loader;
}

/** Returns a fresh token for this action, or '' when reCAPTCHA isn't configured. */
export async function getRecaptchaToken(action: string): Promise<string> {
  if (!SITE_KEY) return '';
  await loadRecaptcha();
  const g = window.grecaptcha;
  if (!g) throw new Error('reCAPTCHA unavailable');
  await new Promise<void>((r) => g.ready(r));
  return g.execute(SITE_KEY, { action });
}

export const recaptchaEnabled = Boolean(SITE_KEY);
