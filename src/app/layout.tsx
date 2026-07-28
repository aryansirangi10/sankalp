import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'SANKALP — Enterprise Analytics Command Center',
  description: "India's premier AI-powered enterprise analytics platform — 36 states, 31 modes, real-time GST intelligence",
  keywords: ['enterprise analytics', 'India', 'GST', 'FMCG', 'B2B', 'revenue', 'SANKALP'],
};

export const viewport: Viewport = {
  themeColor: '#FF6B35',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <head>
        {/* Preconnect for Google Fonts performance */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* Premium font stack: Sora (display) + Inter (body) + JetBrains Mono (data) + Noto Sans Devanagari (Hindi) */}
        <link
          href="https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700;800&family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&family=Noto+Sans+Devanagari:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen antialiased overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
