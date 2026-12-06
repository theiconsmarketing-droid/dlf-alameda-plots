import type { Metadata, Viewport } from 'next';
import { measurementBootstrap, receiptEvent } from '@/lib/measurement';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://alamedaplotsbydlf.in'),
  alternates: {
    canonical: '/',
  },
  title: 'DLF Alameda Plots | 150 Sq. Yd. Ready Freehold Plots at just ₹3.90 Cr* in Sector 73, Gurugram',
  description:
    'Own a ready-to-build 150 sq. yd. freehold plot at just ₹3.90 Cr* (₹2.60 Lakh / Sq. Yd.) in DLF Alameda, Sector 73, Gurugram. Settled 114-acre gated township with immediate registry.',
  keywords: [
    'DLF Alameda plots',
    'DLF Alameda Sector 73 Gurugram',
    '150 sq yd plot DLF Alameda',
    'DLF Alameda 150 sq yd price',
    'freehold residential plots Sector 73 Gurgaon',
    'ready to build plots Gurugram SPR Road',
    'DLF plots Gurugram',
  ],
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-snippet': -1,
      'max-image-preview': 'large',
      'max-video-preview': -1,
    },
  },
  icons: {
    icon: '/assets/dlf-alameda-logo.png',
    apple: '/assets/dlf-alameda-logo.png',
  },
  openGraph: {
    url: 'https://alamedaplotsbydlf.in',
    siteName: 'DLF Alameda 150 Sq. Yd. Plots - ICONS',
    locale: 'en_IN',
    title: 'DLF Alameda Plots | 150 Sq. Yd. Ready Freehold Plots at just ₹3.90 Cr*',
    description:
      "Below market value exclusive offer: ready-to-build 150 sq. yd. freehold plots at ₹2.60 Lakh / Sq. Yd. (₹3.90 Cr*) in DLF's settled 114-acre township, Sector 73, Gurugram.",
    type: 'website',
    images: [
      {
        url: '/assets/hero-bg.jpg',
        width: 1200,
        height: 630,
        alt: 'DLF Alameda Sector 73 Gurugram gated entrance avenue',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'DLF Alameda Plots | 150 Sq. Yd. Freehold Plots at ₹3.90 Cr*',
    description:
      'Below market value exclusive offer on last 7 ready-to-build 150 sq. yd. plots in DLF Alameda, Sector 73, Gurugram.',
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
        <script
          dangerouslySetInnerHTML={{
            __html: `${measurementBootstrap}(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s);j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','GTM-5LTSLH67');${receiptEvent}`,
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
      <body>
        <noscript>
          <iframe src="https://www.googletagmanager.com/ns.html?id=GTM-5LTSLH67" height="0" width="0" style={{ display: 'none', visibility: 'hidden' }} />
        </noscript>
        {children}
      </body>
    </html>
  );
}
