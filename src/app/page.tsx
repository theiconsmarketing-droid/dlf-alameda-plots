import AlamedaLanding from '@/components/AlamedaLanding';
import { FAQ_ITEMS } from '@/data/alameda';

const SITE_URL = 'https://alamedaplotsbydlf.in';

const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: SITE_URL,
      name: 'DLF Alameda 150 Sq. Yd. Plots',
      inLanguage: 'en-IN',
    },
    {
      '@type': 'RealEstateAgent',
      '@id': `${SITE_URL}/#agent`,
      name: 'ICONS',
      url: SITE_URL,
      description:
        'Authorized RERA-registered real estate channel partner (HRERA-PKL-REA-730-2021, HRERA Panchkula) for DLF Alameda, Sector 73, Gurugram.',
      identifier: 'HRERA-PKL-REA-730-2021',
      areaServed: {
        '@type': 'City',
        name: 'Gurugram',
      },
      telephone: '+919873644525',
    },
    {
      '@type': 'Place',
      '@id': `${SITE_URL}/#place`,
      name: 'DLF Alameda, Sector 73, Gurugram',
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Sector 73, Off Southern Peripheral Road',
        addressLocality: 'Gurugram',
        addressRegion: 'Haryana',
        postalCode: '122004',
        addressCountry: 'IN',
      },
      geo: {
        '@type': 'GeoCoordinates',
        latitude: 28.4024,
        longitude: 77.0185,
      },
    },
    {
      '@type': 'RealEstateListing',
      '@id': `${SITE_URL}/#listing`,
      name: 'DLF Alameda 150 Sq. Yd. Ready-to-Build Freehold Plots',
      description:
        'Below market value exclusive offer on ready-to-build 150 sq. yd. freehold plots at ₹2.60 Lakh per Sq. Yd. (₹3.90 Cr*) inside the 114-acre settled DLF Alameda gated township in Sector 73, Gurugram. Prevailing market fair value is ₹3.50 Lakh per Sq. Yd. (₹5.25 Cr). Last 7 plots available.',
      url: SITE_URL,
      image: [
        `${SITE_URL}/assets/hero-bg.jpg`,
        `${SITE_URL}/assets/plot-actual-04.jpg`,
        `${SITE_URL}/assets/plot-actual-01.jpg`,
      ],
      floorSize: {
        '@type': 'QuantitativeValue',
        value: 150,
        unitCode: 'YDK',
        unitText: 'Sq. Yd.',
      },
      contentLocation: { '@id': `${SITE_URL}/#place` },
      offers: {
        '@type': 'Offer',
        price: 39000000,
        priceCurrency: 'INR',
        availability: 'https://schema.org/LimitedAvailability',
        url: SITE_URL,
        seller: { '@id': `${SITE_URL}/#agent` },
      },
    },
    {
      '@type': 'VideoObject',
      '@id': `${SITE_URL}/#video`,
      name: '150 Sq. Yd. Plot Construction Vision (Artist Impression)',
      description:
        'Conceptual artist impression timelapse illustrating stage-by-stage home construction on a 150 sq. yd. freehold plot in DLF Alameda, Sector 73, Gurugram.',
      thumbnailUrl: `${SITE_URL}/assets/plot-construction-poster.jpg`,
      contentUrl: `${SITE_URL}/assets/plot-construction.mp4`,
      uploadDate: '2026-12-04T00:00:00+05:30',
      duration: 'PT12S',
    },
    {
      '@type': 'FAQPage',
      '@id': `${SITE_URL}/#faq`,
      mainEntity: FAQ_ITEMS.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.a,
        },
      })),
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${SITE_URL}/#breadcrumb`,
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'DLF Alameda 150 Sq. Yd. Plots',
          item: SITE_URL,
        },
      ],
    },
  ],
};

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <AlamedaLanding />
    </>
  );
}
