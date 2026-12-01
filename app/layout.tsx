import type { Metadata, Viewport } from 'next';
import { GeistSans } from 'geist/font/sans';
import './globals.css';
import { Providers } from './providers';
import { AppShell } from '@/components/layout/app-shell';

export const metadata: Metadata = {
  title: { default: 'FreshMind — Your fridge, smarter.', template: '%s · FreshMind' },
  description: 'AI smart fridge manager: scan your fridge, track expiry dates, cook with what you have and never waste food.',
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#F7F7F2' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={GeistSans.variable}>
      <body className="font-sans">
        <Providers><AppShell>{children}</AppShell></Providers>
      </body>
    </html>
  );
}
