// Google Analytics 4 helpers. Everything is a no-op until NEXT_PUBLIC_GA_ID is set.
// Never send names, emails or phone numbers to Analytics.

export const GA_ID = process.env.NEXT_PUBLIC_GA_ID || '';

type Gtag = (...args: unknown[]) => void;

export function track(event: string, params: Record<string, string | number | boolean | undefined> = {}) {
  if (typeof window === 'undefined') return;
  const gtag = (window as unknown as { gtag?: Gtag }).gtag;
  if (gtag) gtag('event', event, params);
}
