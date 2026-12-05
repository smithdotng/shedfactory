import { recaptchaEnabled } from '@/lib/recaptcha-client';

// Google requires this notice when the reCAPTCHA badge is hidden.
export default function RecaptchaNotice({ className = '' }: { className?: string }) {
  if (!recaptchaEnabled) return null;
  return (
    <p className={`recaptcha-notice ${className}`}>
      Protected by reCAPTCHA. Google’s{' '}
      <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Privacy Policy</a> and{' '}
      <a href="https://policies.google.com/terms" target="_blank" rel="noopener noreferrer">Terms of Service</a> apply.
    </p>
  );
}
