import type { Metadata } from 'next';
import { Fraunces, Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { StoreProvider } from '@/components/StoreProvider';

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
  title: {
    default: 'Kaffy Foodz & Spices — Authentic Ghanaian Shito & Spices',
    template: '%s | Kaffy Foodz & Spices',
  },
  description:
    'Small-batch Ghanaian Shito in three jar sizes, aromatic spice blends, and pantry staples. Order online in seconds and confirm directly on WhatsApp.',
  openGraph: {
    title: 'Kaffy Foodz & Spices — Authentic Ghanaian Shito & Spices',
    description:
      'Small-batch Ghanaian Shito in three jar sizes, aromatic spice blends, and pantry staples. Order online and confirm on WhatsApp.',
    type: 'website',
    locale: 'en_GH',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Kaffy Foodz & Spices — Authentic Ghanaian Shito & Spices',
    description:
      'Authentic Ghanaian Shito, spices, and food products delivered across Ghana.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${fraunces.variable} ${plusJakarta.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-[#FAF9F6] text-[#1C1917] antialiased" suppressHydrationWarning>
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
