import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from './providers';

const inter = Inter({ subsets: ['latin', 'cyrillic'] });

export const metadata: Metadata = {
  title: 'Админ панель',
};

const colorScript = `(function(){try{var c=localStorage.getItem('market-primary');if(!c)return;var m={orange:'24 100% 50%',red:'0 84% 60%',rose:'347 77% 60%',violet:'258 90% 66%',indigo:'239 84% 67%',blue:'217 91% 60%',sky:'199 89% 48%',teal:'173 80% 40%',emerald:'160 84% 39%',lime:'84 81% 44%',amber:'38 92% 50%',slate:'215 16% 47%'};var h=m[c];if(h){document.documentElement.style.setProperty('--primary',h);document.documentElement.style.setProperty('--ring',h)}}catch(e){}})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: colorScript }} />
      </head>
      <body className={inter.className}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
