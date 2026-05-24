import type { Metadata, Viewport } from 'next';
import { Providers } from './providers';
import './globals.css';

export const metadata: Metadata = {
  title: 'CryptoFolio — Financial Dashboard',
  description:
    'Real-time cryptocurrency and financial portfolio dashboard with advanced analytics, interactive charts, and transaction tracking.',
  keywords: ['crypto', 'dashboard', 'portfolio', 'bitcoin', 'ethereum', 'finance', 'analytics'],
  authors: [{ name: 'CryptoFolio' }],
  robots: 'index, follow',
  openGraph: {
    title: 'CryptoFolio Dashboard',
    description: 'Track your crypto portfolio in real-time',
    type: 'website',
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#070c18' },
    { media: '(prefers-color-scheme: light)', color: '#f8fafc' },
  ],
};

interface RootLayoutProps {
  children: React.ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
