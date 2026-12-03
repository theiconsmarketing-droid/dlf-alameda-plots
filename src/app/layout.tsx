import type { Metadata, Viewport } from 'next';
import { Newsreader, Poppins } from 'next/font/google';
import './globals.css';

const newsreader = Newsreader({
  subsets: ['latin'],
  weight: ['400', '500'],
  style: ['normal', 'italic'],
  variable: '--font-newsreader',
  display: 'swap',
});

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-poppins',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'DLF Alameda Plots | 150 Sq. Yd. Freehold Land at ₹3.90 Cr* in Sector 73, Gurugram',
  description:
    'Own a ready-to-build 150 sq. yd. freehold plot starting at ₹3.90 Cr* in DLF Alameda, Sector 73, SPR Road, Gurugram. Settled 114-acre gated township with immediate registry.',
  openGraph: {
    title: 'DLF Alameda Plots | 150 Sq. Yd. Freehold Land at ₹3.90 Cr*',
    description:
      "Ready-to-build 150 sq. yd. freehold plots starting at ₹3.90 Cr* in DLF's 114-acre gated township on SPR Road, Sector 73, Gurugram.",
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
    <html lang="en" className={`${newsreader.variable} ${poppins.variable}`}>
      <head>
        <link
          rel="preload"
          as="image"
          href="/assets/hero-bg.webp"
          type="image/webp"
          fetchPriority="high"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
