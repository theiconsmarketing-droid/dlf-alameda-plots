'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { WA_NUMBER } from '@/data/alameda';

interface StoredLead {
  name?: string;
  phone?: string;
  email?: string;
  topic?: string;
  budget?: string;
}

const SIZE_OPTS = [
  { label: 'Standard 150 Sq. Yd.', val: 'Standard 150 Sq. Yd. (₹3.90 Cr*)' },
  { label: 'Park-Facing 150 Sq. Yd.', val: 'Park-Facing 150 Sq. Yd.' },
  { label: 'Corner 150 Sq. Yd.', val: 'Corner 150 Sq. Yd.' },
];

const TIMELINE_OPTS = ['Within 30 Days', '1 to 3 Months', 'Just Exploring'];
const PURPOSE_OPTS = [
  { label: 'Build Family Home', val: 'Build Family Home' },
  { label: 'Investment', val: 'Long-Term Investment' },
];

export default function ThankYouClient() {
  const [lead, setLead] = useState<StoredLead>({ topic: 'Request Cost Sheet' });
  const [size, setSize] = useState(SIZE_OPTS[0].val);
  const [timeline, setTimeline] = useState(TIMELINE_OPTS[0]);
  const [purpose, setPurpose] = useState(PURPOSE_OPTS[0].val);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem('alamedaLead');
      if (raw) {
        setLead((prev) => ({ ...prev, ...JSON.parse(raw) }));
      }
    } catch {}
  }, []);

  const waLines = [
    `Hi, I just requested ${lead.topic || 'DLF Alameda details'}.`,
    lead.name ? `Name: ${lead.name}` : '',
    lead.phone ? `Phone: ${lead.phone}` : '',
    lead.budget ? `Indicative Budget: ${lead.budget}` : '',
    `Preferred Size: ${size}`,
    `Timeline: ${timeline}`,
    `Purpose: ${purpose}`,
  ]
    .filter(Boolean)
    .join('\n');

  const waHref = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(waLines)}`;

  return (
    <div
      style={{
        minHeight: '100svh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '28px 16px',
        background: 'var(--bg)',
      }}
    >
      <main
        style={{
          width: 'min(580px, 100%)',
          padding: 'clamp(28px, 4.5vw, 44px)',
          borderRadius: '12px',
          background: '#FFFFFF',
          border: '1px solid var(--line-strong)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          gap: '14px',
        }}
      >
        <img
          src="/assets/dlf-alameda-logo.png"
          alt="DLF Alameda"
          style={{ height: '40px', width: 'auto' }}
        />
        <div
          aria-hidden="true"
          style={{
            width: '50px',
            height: '50px',
            borderRadius: '12px',
            background: 'var(--accent)',
            color: '#FAF9F6',
            display: 'grid',
            placeItems: 'center',
          }}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 6 9 17l-5-5" />
          </svg>
        </div>

        <h1
          style={{
            margin: '2px 0 0',
            fontFamily: 'var(--font-serif)',
            fontWeight: 400,
            fontSize: 'clamp(30px, 4.4vw, 42px)',
            lineHeight: 1.06,
          }}
        >
          {lead.name ? `Thank you, ${lead.name}.` : 'Thank you for your request.'}
        </h1>
        <p style={{ margin: 0, fontSize: '15px', color: 'var(--ink-soft)', maxWidth: '44ch' }}>
          Share your quick preferences below so our advisor brings the exact matching DLF Alameda plot options on WhatsApp.
        </p>

        {(lead.topic || lead.phone) && (
          <div
            style={{
              width: '100%',
              padding: '13px 16px',
              borderRadius: '10px',
              background: 'var(--surface)',
              border: '1px solid var(--line)',
              fontSize: '14px',
              display: 'flex',
              flexDirection: 'column',
              gap: '4px',
            }}
          >
            <strong>{lead.topic || 'DLF Alameda Plot Inquiry'}</strong>
            <span style={{ fontSize: '12.5px', color: 'var(--ink-soft)' }}>
              {[lead.phone, lead.budget, lead.email].filter(Boolean).join(' · ')}
            </span>
          </div>
        )}

        <div
          style={{
            width: '100%',
            padding: '18px',
            borderRadius: '10px',
            background: 'var(--bg)',
            border: '1px solid var(--line)',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
            marginTop: '4px',
          }}
        >
          <h2 style={{ margin: 0, fontFamily: 'var(--font-sans)', fontWeight: 600, fontSize: '17px' }}>
            Your Buyer Preferences
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--ink-muted)' }}>
              Preferred 150 Sq. Yd. Option
            </span>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '8px' }}>
              {SIZE_OPTS.map((o) => (
                <button
                  key={o.val}
                  type="button"
                  className="budget-pill"
                  aria-pressed={size === o.val}
                  onClick={() => setSize(o.val)}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--ink-muted)' }}>
              Planning Timeline
            </span>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '8px' }}>
              {TIMELINE_OPTS.map((t) => (
                <button
                  key={t}
                  type="button"
                  className="budget-pill"
                  aria-pressed={timeline === t}
                  onClick={() => setTimeline(t)}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--ink-muted)' }}>
              Purpose
            </span>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '8px' }}>
              {PURPOSE_OPTS.map((p) => (
                <button
                  key={p.val}
                  type="button"
                  className="budget-pill"
                  aria-pressed={purpose === p.val}
                  onClick={() => setPurpose(p.val)}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '12px', marginTop: '8px', width: '100%' }}>
          <a className="btn btn-wa" href={waHref} target="_blank" rel="noopener noreferrer">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
              <circle cx="9.5" cy="12" r="0.8" fill="currentColor" stroke="none" />
              <circle cx="12.5" cy="12" r="0.8" fill="currentColor" stroke="none" />
              <circle cx="15.5" cy="12" r="0.8" fill="currentColor" stroke="none" />
            </svg>
            <span>Send Preferences on WhatsApp</span>
          </a>
          <Link className="btn btn-outline" href="/">
            Back to DLF Alameda
          </Link>
        </div>

        <p style={{ margin: '6px 0 0', fontSize: '12px', color: 'var(--ink-muted)' }}>
          <Link href="/privacy-policy" style={{ color: 'var(--accent)', fontWeight: 600 }}>
            Privacy Policy
          </Link>
        </p>
      </main>
    </div>
  );
}
