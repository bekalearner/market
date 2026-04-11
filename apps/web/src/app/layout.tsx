import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from './providers';
import { serverFetch } from '@/shared/api/server';

const inter = Inter({ subsets: ['latin', 'cyrillic'] });

interface Settings {
  storeName: string;
  tagline: string;
  seoTitle?: string | null;
  seoDescription?: string | null;
  phone?: string;
  address?: string;
  logoUrl?: string | null;
  faviconUrl?: string | null;
}

export async function generateMetadata(): Promise<Metadata> {
  const s = await serverFetch<Settings>('/settings');
  const storeName = s?.storeName || 'Market';
  const title = s?.seoTitle || `${storeName} — ${s?.tagline || 'Всё для вашего дома'}`;
  const description = s?.seoDescription || `Интернет-магазин товаров для дома в Кыргызстане. Косметика, бытовая химия, посуда, текстиль и многое другое.`;

  return {
    title: { default: title, template: `%s` },
    description,
    ...((s?.faviconUrl || s?.logoUrl) && {
      icons: {
        icon: { url: s.faviconUrl || s.logoUrl!, type: (s.faviconUrl || s.logoUrl!).endsWith('.svg') ? 'image/svg+xml' : (s.faviconUrl || s.logoUrl!).endsWith('.ico') ? 'image/x-icon' : 'image/png' },
        apple: s.faviconUrl || s.logoUrl!,
      },
    }),
    openGraph: {
      type: 'website',
      locale: 'ru_RU',
      siteName: storeName,
      title,
      description,
    },
  };
}

const colorScript = `(function(){try{var c=localStorage.getItem('market-primary');if(!c)return;var m={orange:'25 95% 53%',red:'0 84% 60%',rose:'347 77% 60%',violet:'258 90% 66%',indigo:'239 84% 67%',blue:'217 91% 60%',sky:'199 89% 48%',teal:'173 80% 40%',emerald:'160 84% 39%',lime:'84 81% 44%',amber:'38 92% 50%',slate:'215 16% 47%'};var h=m[c];if(h){var p=h.split(' '),n=parseFloat(p[0]),s=parseFloat(p[1]),l=parseFloat(p[2]);document.documentElement.style.setProperty('--color-primary',h);document.documentElement.style.setProperty('--color-primary-hover',n+' '+s+'% '+Math.max(l-8,10)+'%');document.documentElement.style.setProperty('--color-primary-light',n+' '+s+'% 95%')}}catch(e){}})()`;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const s = await serverFetch<Settings>('/settings');
  const storeName = s?.storeName || 'Market';
  const baseUrl = process.env.WEB_URL || 'http://localhost:3000';

  const organizationLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: storeName,
    description: s?.seoDescription || `Интернет-магазин товаров для дома в Кыргызстане`,
    url: baseUrl,
    ...(s?.phone && { telephone: s.phone }),
    ...(s?.address && { address: { '@type': 'PostalAddress', streetAddress: s.address } }),
    ...(s?.logoUrl && { logo: s.logoUrl }),
  });

  return (
    <html lang="ru" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: colorScript }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: organizationLd }} />
      </head>
      <body className={inter.className}>
        <Providers>
          <div className="bg-glow" aria-hidden>
            <div className="bg-glow-blob" />
            <div className="bg-glow-blob" />
            <div className="bg-glow-blob" />
          </div>
          <div className="relative z-10">
            {children}
          </div>
        </Providers>
      </body>
    </html>
  );
}
