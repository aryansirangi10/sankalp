import type { Metadata, Viewport } from 'next';
import {
  Bricolage_Grotesque,
  Plus_Jakarta_Sans,
  JetBrains_Mono,
  Noto_Sans_Devanagari,
  Noto_Sans_Gujarati,
  Noto_Sans_Bengali,
  Noto_Sans_Tamil,
} from 'next/font/google';
import './globals.css';

// Fonts are self-hosted by next/font: no render-blocking request to Google and no layout shift.
const display = Bricolage_Grotesque({ subsets: ['latin'], variable: '--font-display', display: 'swap' });
const body = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-body', display: 'swap' });
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono', display: 'swap' });
// Indic scripts for the six supported languages (loaded only when glyphs are used)
const devanagari = Noto_Sans_Devanagari({ subsets: ['devanagari'], weight: ['400', '600', '700'], variable: '--font-hindi', display: 'swap', preload: false });
const gujarati = Noto_Sans_Gujarati({ subsets: ['gujarati'], weight: ['400', '600', '700'], variable: '--font-gujarati', display: 'swap', preload: false });
const bengali = Noto_Sans_Bengali({ subsets: ['bengali'], weight: ['400', '600', '700'], variable: '--font-bengali', display: 'swap', preload: false });
const tamil = Noto_Sans_Tamil({ subsets: ['tamil'], weight: ['400', '600', '700'], variable: '--font-tamil', display: 'swap', preload: false });

export const metadata: Metadata = {
  title: 'SANKALP — Enterprise Analytics Command Center',
  description: "India's premier AI-powered enterprise analytics platform — 36 states, 31 modes, real-time GST intelligence",
  keywords: ['enterprise analytics', 'India', 'GST', 'FMCG', 'B2B', 'revenue', 'SANKALP'],
};

export const viewport: Viewport = {
  themeColor: '#0A0E1A',
};

const fontVars = [display, body, mono, devanagari, gujarati, bengali, tamil].map((f) => f.variable).join(' ');

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`dark ${fontVars}`}>
      <body className="min-h-screen antialiased overflow-x-hidden">{children}</body>
    </html>
  );
}
