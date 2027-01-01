import type { Metadata, Viewport } from 'next';
import { JetBrains_Mono, Plus_Jakarta_Sans, Schibsted_Grotesk } from 'next/font/google';
import './globals.css';
import { MotionProvider } from '@/components/layout/MotionProvider';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { getServerSession } from '@/lib/auth/session';
import { getPublicContactConfig } from '@/lib/supabase/config';

const schibsted = Schibsted_Grotesk({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-schibsted',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta',
});

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-jetbrains',
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Kigezi MarketLink — Connecting Kigezi Businesses to Customers Through AI',
    template: '%s | Kigezi MarketLink',
  },
  description:
    'Discover fresh agricultural produce, connect with trusted local suppliers, and explore businesses across Kabale District and the greater Kigezi region of Uganda.',
  icons: {
    icon: [
      { url: '/icons/favicon-32.png', sizes: '32x32', type: 'image/png' },
      { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [{ url: '/apple-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  openGraph: {
    title: 'Kigezi MarketLink',
    description:
      'Connecting Kigezi Businesses to Customers Through AI. Fresh produce, local directory, and smart marketplace discovery for Kabale, Uganda.',
    type: 'website',
    locale: 'en_UG',
    siteName: 'Kigezi MarketLink',
  },
};

export const viewport: Viewport = {
  themeColor: '#C92D55',
  width: 'device-width',
  initialScale: 1,
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession();
  const contact = getPublicContactConfig();

  return (
    <html
      lang="en"
      className={`${schibsted.variable} ${jakarta.variable} ${jetbrains.variable}`}
    >
      <body className="min-h-screen flex flex-col bg-ivory text-ink">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-raspberry focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        >
          Skip to main content
        </a>
        <MotionProvider>
          <SiteHeader
            isAuthenticated={Boolean(session.user)}
            isAdmin={session.roles.includes('admin')}
            contactPhone={contact.phone}
          />
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <SiteFooter />
        </MotionProvider>
      </body>
    </html>
  );
}
