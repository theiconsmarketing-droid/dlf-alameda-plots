import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  alternates: {
    canonical: '/privacy-policy',
  },
  title: 'Privacy Policy & Disclaimer | DLF Alameda Plots, Sector 73 Gurugram',
  description:
    'Privacy Policy, data usage terms, and ICONS Channel Partner RERA disclosure (HRERA-PKL-REA-730-2021) for DLF Alameda Plots advisory in Sector 73, Gurugram.',
};

export default function PrivacyPolicyPage() {
  return (
    <div style={{ minHeight: '100svh', background: 'var(--bg)', padding: '36px 18px 64px' }}>
      <main
        style={{
          width: 'min(820px, 100%)',
          margin: '0 auto',
          background: '#FFFFFF',
          border: '1px solid var(--line-strong)',
          borderRadius: '12px',
          padding: 'clamp(26px, 4.5vw, 48px)',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
            flexWrap: 'wrap',
            paddingBottom: '20px',
            marginBottom: '24px',
            borderBottom: '1px solid var(--line)',
          }}
        >
          <Link href="/" aria-label="Back to DLF Alameda">
            <img
              src="/assets/dlf-alameda-logo.png"
              alt="DLF Alameda"
              style={{ height: '36px', width: 'auto' }}
            />
          </Link>
          <Link href="/" className="btn btn-outline">
            Back to DLF Alameda
          </Link>
        </div>

        <h1
          style={{
            margin: '0 0 8px',
            fontFamily: 'var(--font-serif)',
            fontWeight: 400,
            fontSize: 'clamp(30px, 3.8vw, 42px)',
            lineHeight: 1.08,
          }}
        >
          Privacy Policy &amp; Channel Partner Disclosure
        </h1>
        <p style={{ margin: '0 0 24px', fontSize: '13.5px', color: 'var(--ink-muted)' }}>
          Last updated: December 2026 · Sector 73, SPR Road, Gurugram
        </p>

        <div
          style={{
            padding: '16px 18px',
            borderRadius: '10px',
            background: 'var(--surface)',
            border: '1px solid var(--line)',
            marginBottom: '22px',
            fontSize: '14.5px',
            color: 'var(--ink-soft)',
          }}
        >
          <strong style={{ color: 'var(--ink)' }}>Channel Partner Disclosure:</strong> This website is operated by <strong style={{ color: 'var(--ink)' }}>ICONS</strong>, an authorized real estate channel partner (Agent RERA Registration No.: <strong style={{ color: 'var(--ink)' }}>HRERA-PKL-REA-730-2021</strong>, dated 24.12.2021, HRERA Panchkula), for information, price discovery, and private site visit scheduling in DLF Alameda, Sector 73, Gurugram. This is <strong>not</strong> the official website of DLF Limited. Project HRERA reference numbers: <strong>RC/REP/HARERA/GGM/491/223/2021/59</strong> (dated 21.09.2021) and <strong>GGM/632/364/2022/107</strong> (verifiable at{' '}
          <a href="https://haryanarera.gov.in/" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent)', fontWeight: 600 }}>
            haryanarera.gov.in
          </a>
          ).
        </div>

        <h2 style={{ margin: '24px 0 8px', fontSize: '18px', fontWeight: 600 }}>1. Information We Collect</h2>
        <p style={{ color: 'var(--ink-soft)' }}>
          When you request a cost sheet, plot availability list, or private site visit on this website, we collect only the details you choose to share: your name, 10-digit mobile number, preferred next step, and standard campaign attribution parameters.
        </p>

        <h2 style={{ margin: '24px 0 8px', fontSize: '18px', fontWeight: 600 }}>2. How We Use Your Information</h2>
        <p style={{ color: 'var(--ink-soft)' }}>
          Our advisory desk uses your contact details to share the requested DLF Alameda cost sheet, block-wise availability, and coordinate your private on-site walkthrough in Sector 73, Gurugram, via phone call or WhatsApp.
        </p>

        <p style={{ color: 'var(--ink-soft)' }}>
          We use Google Analytics to measure site usage and Google Ads to measure enquiries attributed to our ads. If you opt in on the enquiry form, we share a hashed version of your mobile number with Google Ads for ad measurement. You can submit an enquiry with this option unchecked.
        </p>

        <h2 style={{ margin: '24px 0 8px', fontSize: '18px', fontWeight: 600 }}>3. Data Protection &amp; No Spam Policy</h2>
        <p style={{ color: 'var(--ink-soft)' }}>
          We do not sell, rent, or trade your mobile number to unrelated third-party telemarketers. By submitting your details, you consent to receive a direct response via phone call, SMS, or WhatsApp from our advisory desk regarding DLF Alameda plots.
        </p>

        <h2 style={{ margin: '24px 0 8px', fontSize: '18px', fontWeight: 600 }}>4. Representative Visuals &amp; Pricing Disclaimer</h2>
        <p style={{ color: 'var(--ink-soft)' }}>
          Architectural visuals shown on this website are representative depictions for illustration. Buyers are advised to visit the physical plot, surrounding roads, and review original title documents in Sector 73 before making a purchase decision. All exclusive prices and market comparisons are indicative and subject to availability and statutory charges.
        </p>

        <h2 style={{ margin: '24px 0 8px', fontSize: '18px', fontWeight: 600 }}>5. Opt-Out &amp; Data Deletion</h2>
        <p style={{ color: 'var(--ink-soft)' }}>
          You may request deletion of your contact information or opt out of follow-up messages at any time by contacting our advisory desk via phone or WhatsApp.
        </p>
      </main>
    </div>
  );
}
