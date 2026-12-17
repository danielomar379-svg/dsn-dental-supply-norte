import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import './globals.css';

// Self-hosted variable fonts with metric-matched fallbacks (no layout shift when they load)
const manrope = localFont({ src: '../fonts/manrope-latin-wght-normal.woff2', weight: '200 800', variable: '--font-manrope', display: 'swap' });
const inter = localFont({ src: '../fonts/inter-latin-wght-normal.woff2', weight: '100 900', variable: '--font-inter', display: 'swap' });
import { AppState } from '@/components/AppState';
import { Header } from '@/components/Header';
import { Footer, FloatingActions } from '@/components/Footer';
import { categories, products, mainImage } from '@/lib/catalog';
import { ScrollProgress, Glow } from '@/components/motion';

const site = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: { default: 'DSN Dental Supply Norte · Equipos EIGHTEETH', template: '%s | DSN Dental Supply Norte' },
  description: 'Distribuidor autorizado EIGHTEETH en México. Explora, compara, cotiza y compra endomotores, escáneres intraorales, rayos X portátiles, lupas, microscopio y más.',
  openGraph: { type: 'website', locale: 'es_MX', siteName: 'DSN Dental Supply Norte', images: ['/images/products/acuvision-x/front.webp'] },
  icons: { icon: '/images/brand/dsn-mark.png' },
};
export const viewport: Viewport = { themeColor: '#0a2445', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const cats = categories.map((c) => ({
    slug: c.slug, n: c.n, name: c.name, img: mainImage(products.find((p) => p.id === c.cover)!).src,
    count: `${c.models} ${c.models === 1 ? 'ficha' : 'fichas'}${c.references ? ` · ${c.references} referencias` : ''}`,
  }));
  return (
    <html lang="es-MX" className={`${manrope.variable} ${inter.variable}`}>
      <body>
        <AppState>
          <ScrollProgress />
          <Glow />
          <Header cats={cats} />
          <main id="main">{children}</main>
          <Footer cats={cats} />
          <FloatingActions />
        </AppState>
      </body>
    </html>
  );
}
