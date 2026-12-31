import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import './globals.css';

const latin = localFont({ variable: '--latin', display: 'swap', src: [
  { path: './fonts/archivo-latin-400-normal.woff2', weight: '400' },
  { path: './fonts/archivo-latin-600-normal.woff2', weight: '600' },
  { path: './fonts/archivo-latin-800-normal.woff2', weight: '800' },
] });
const arabe = localFont({ variable: '--arabe', display: 'swap', preload: false, src: [
  { path: './fonts/cairo-arabic-400-normal.woff2', weight: '400' },
  { path: './fonts/cairo-arabic-700-normal.woff2', weight: '700' },
] });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: "Rénovation d'appartements",
  appleWebApp: { capable: true, title: 'Rénovation', statusBarStyle: 'default' },
};
export const viewport: Viewport = { themeColor: '#1b3fd6' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="fr" className={`${latin.variable} ${arabe.variable}`}><body>{children}</body></html>;
}
