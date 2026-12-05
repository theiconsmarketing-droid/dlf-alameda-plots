import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://alamedaplotsbydlf.in'),
  alternates: {
    canonical: '/',
  },
  title: 'DLF Alameda Plots | 150 Sq. Yd. Ready Freehold Plots at just ₹3.90 Cr* in Sector 73, Gurugram',
  description:
    'Own a ready-to-build 150 sq. yd. freehold plot at just ₹3.90 Cr* in DLF Alameda, Sector 73, Gurugram. Settled 114-acre gated township with immediate registry.',
  openGraph: {
    url: 'https://alamedaplotsbydlf.in',
    title: 'DLF Alameda Plots | 150 Sq. Yd. Ready Freehold Plots at just ₹3.90 Cr*',
    description:
      "Ready-to-build 150 sq. yd. freehold plots at just ₹3.90 Cr* in DLF's 114-acre gated township in Sector 73, Gurugram.",
    type: 'website',
    images: ['/assets/hero-bg.jpg'],
  },
};

export const viewport: Viewport = {
  themeColor: '#FAF9F6',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <script async src="https://www.googletagmanager.com/gtm.js?id=GTM-5LTSLH67" />
        <script async src="https://www.googletagmanager.com/gtm.js?id=AW-17352966330" />
        <script
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date());`,
          }}
        />
        <link
          rel="preload"
          as="image"
          href="/assets/hero-bg.webp"
          type="image/webp"
          fetchPriority="high"
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;1,6..72,400&family=Poppins:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
