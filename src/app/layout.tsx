import type { Metadata, Viewport } from 'next';
import { Inter, JetBrains_Mono, Vazirmatn } from 'next/font/google';
import './globals.css';
import { ThemeProvider } from '@/context/ThemeContext';
import { legacyBrand } from '@/content/legacySnapshot';
import MobileBottomNav from '@/components/MobileBottomNav';
import GoftinoScript from '@/components/GoftinoScript';
import SessionSync from '@/components/SessionSync';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
  weight: ['400', '500', '600', '700'],
  adjustFontFallback: true,
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-mono',
  weight: ['400', '500', '600', '700'],
  adjustFontFallback: true,
});

const vazirmatn = Vazirmatn({
  subsets: ['arabic', 'latin'],
  display: 'swap',
  variable: '--font-vazirmatn',
  weight: ['400', '500', '600', '700', '800', '900'],
  adjustFontFallback: true,
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f8fafc' },
    { media: '(prefers-color-scheme: dark)', color: '#020617' },
  ],
};

export const metadata: Metadata = {
  title: legacyBrand.ogTitle,
  description: legacyBrand.ogDescription,
  keywords: legacyBrand.keywords,
  openGraph: {
    title: legacyBrand.ogTitle,
    description: legacyBrand.ogDescription,
    type: 'website',
    locale: 'fa_IR',
    siteName: legacyBrand.appNameFa,
  },
  twitter: {
    card: 'summary_large_image',
    title: legacyBrand.ogTitle,
    description: legacyBrand.ogDescription,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="fa"
      dir="rtl"
      suppressHydrationWarning
      className={`${vazirmatn.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body
        className={`${vazirmatn.className} font-sans antialiased min-h-screen flex flex-col overflow-x-clip pb-[4.5rem] md:pb-0 text-slate-900 dark:text-slate-100 bg-[radial-gradient(ellipse_120%_80%_at_50%_-20%,rgba(37,99,235,0.08),transparent)] dark:bg-[radial-gradient(ellipse_100%_60%_at_50%_0%,rgba(59,130,246,0.12),transparent)] bg-slate-50 dark:bg-slate-950`}
      >
        <ThemeProvider>
          <a href="#page-main" className="skip-link">
            پرش به محتوای اصلی
          </a>
          <SessionSync />
          {children}
          <MobileBottomNav />
          <GoftinoScript />
        </ThemeProvider>
      </body>
    </html>
  );
}