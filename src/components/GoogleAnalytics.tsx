import Script from 'next/script';
import { GA_ID } from '@/lib/analytics';

// GA4 tag. Page views on in-site navigation are tracked by GA4's enhanced measurement
// ("page changes based on browser history events", on by default).
export default function GoogleAnalytics() {
  if (!GA_ID) return null;
  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
      <Script id="ga4" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}');`}
      </Script>
    </>
  );
}
