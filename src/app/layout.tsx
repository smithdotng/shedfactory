import type { Metadata, Viewport } from 'next';
import './globals.css';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import GoogleAnalytics from '@/components/GoogleAnalytics';
import { site } from '@/lib/content';

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} — Creative Agency, Product Studio & IT Consultancy`, template: `%s | ${site.name}` },
  description: site.description,
  alternates: { canonical: '/', types: { 'application/rss+xml': '/blog/rss.xml' } },
  openGraph: {
    type: 'website',
    url: '/',
    siteName: site.name,
    locale: 'en_GB',
    title: `${site.name} — ${site.tagline}`,
    description: site.description,
    images: [{ url: '/og/default.jpg', width: 1200, height: 630, alt: site.name }],
  },
  twitter: { card: 'summary_large_image', title: `${site.name} — ${site.tagline}`, description: site.description, images: ['/og/default.jpg'] },
  icons: {
    icon: [
      { url: '/assets/images/favicons/favicon-32x32.png', sizes: '32x32' },
      { url: '/assets/images/favicons/favicon-16x16.png', sizes: '16x16' },
    ],
    apple: '/assets/images/favicons/apple-touch-icon.png',
  },
  manifest: '/assets/images/favicons/site.webmanifest',
};

export const viewport: Viewport = { themeColor: '#0e0d0c' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Header />
        <main>{children}</main>
        <Footer />
        <GoogleAnalytics />
      </body>
    </html>
  );
}
