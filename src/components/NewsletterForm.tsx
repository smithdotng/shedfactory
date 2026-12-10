'use client';

import { track } from '@/lib/analytics';
import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { getRecaptchaToken, loadRecaptcha } from '@/lib/recaptcha-client';
import RecaptchaNotice from './RecaptchaNotice';

export default function NewsletterForm() {
  const [state, setState] = useState<{ status: 'idle' | 'busy' | 'ok' | 'err'; msg?: string }>({ status: 'idle' });

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const email = new FormData(form).get('email');
    setState({ status: 'busy' });
    let recaptchaToken = '';
    try {
      recaptchaToken = await getRecaptchaToken('newsletter');
    } catch {
      setState({ status: 'err', msg: 'Our spam check couldn’t load. Please refresh the page and try again.' });
      return;
    }
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, recaptchaToken }),
      });
      const data = await res.json();
      setState({ status: data.success ? 'ok' : 'err', msg: data.message });
      if (data.success) {
        form.reset();
        track('sign_up', { method: 'newsletter' });
      }
    } catch {
      setState({ status: 'err', msg: 'Something went wrong. Please try again.' });
    }
  }

  return (
    <form onSubmit={onSubmit} onFocus={() => loadRecaptcha().catch(() => {})}>
      <div className="newsletter">
        <input type="email" name="email" placeholder="Email address" required aria-label="Email address" />
        <button type="submit" aria-label="Subscribe" disabled={state.status === 'busy'}>
          <ArrowRight size={18} />
        </button>
      </div>
      {state.msg && (
        <p className="newsletter-msg" style={{ color: state.status === 'ok' ? '#7be3b6' : '#ff9a82' }}>
          {state.msg}
        </p>
      )}
      <RecaptchaNotice className="recaptcha-notice--small" />
    </form>
  );
}
