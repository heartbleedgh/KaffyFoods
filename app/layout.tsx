import type { Metadata } from 'next';
import { Fraunces, Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { StoreProvider } from '@/components/StoreProvider';
import { BRAND, HOME_TITLE, HOME_DESCRIPTION, canonicalOrigin, pageMetadata, organizationSchema } from '@/lib/seo';
import { SeoJsonLd } from '@/components/SeoJsonLd';

const fraunces = Fraunces({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-display',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  description: HOME_DESCRIPTION,
  openGraph: pageMetadata(HOME_TITLE, HOME_DESCRIPTION, '/').openGraph,
  twitter: pageMetadata(HOME_TITLE, HOME_DESCRIPTION, '/').twitter,
  metadataBase: new URL(canonicalOrigin()),
  title: { default: `${HOME_TITLE} | ${BRAND}`, template: `%s | ${BRAND}` },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${fraunces.variable} ${plusJakarta.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-[#FAF9F6] text-[#1C1917] antialiased" suppressHydrationWarning>
        <SeoJsonLd data={organizationSchema()} />
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
