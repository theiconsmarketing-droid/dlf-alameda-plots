'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AMENITIES,
  BUDGET_OPTIONS,
  CALL_TEL,
  DOWN_PAYMENT_OPTIONS,
  FAQ_ITEMS,
  GALLERY_ITEMS,
  LANDMARKS,
  TENURE_OPTIONS,
  TOWNSHIP_HIGHLIGHTS,
  TOWNSHIP_STATS,
  VS_DATA,
  WA_DEFAULT_TEXT,
  WA_NUMBER,
  type GalleryItem,
  type VsKey,
} from '@/data/alameda';

declare global {
  interface Window {
    L?: {
      map: (el: HTMLElement | string, opts: Record<string, unknown>) => unknown;
      tileLayer: (url: string, opts: Record<string, unknown>) => { addTo: (m: unknown) => void };
      circleMarker: (
        coords: [number, number],
        opts: Record<string, unknown>
      ) => {
        addTo: (m: unknown) => {
          bindPopup: (html: string) => { openPopup: () => void };
        };
      };
    };
  }
}

function formatInrCompact(amount: number): string {
  const abs = Math.abs(amount);
  if (abs >= 10000000) return `₹ ${(amount / 10000000).toFixed(2)} Cr`;
  if (abs >= 100000) return `₹ ${(amount / 100000).toFixed(2)} Lakh`;
  return `₹ ${Math.round(amount).toLocaleString('en-IN')}`;
}

function isValidPhone(raw: string): boolean {
  const digits = raw.replace(/\D/g, '');
  const core =
    digits.length === 12 && digits.startsWith('91')
      ? digits.slice(2)
      : digits.length === 11 && digits.startsWith('0')
        ? digits.slice(1)
        : digits;
  return core.length === 10 && /^[6-9]\d{9}$/.test(core) && !/^(\d)\1{9}$/.test(core);
}

function getCampaignParams(): Record<string, string> {
  if (typeof window === 'undefined') return {};
  const params = new URLSearchParams(window.location.search);
  const out: Record<string, string> = {};
  ['gclid', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'].forEach((k) => {
    const v = params.get(k);
    if (v) out[k] = v;
  });
  return out;
}

const WhatsAppBubbleIcon = ({ size = 20 }: { size?: number }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
    <circle cx="9.5" cy="12" r="0.8" fill="currentColor" stroke="none" />
    <circle cx="12.5" cy="12" r="0.8" fill="currentColor" stroke="none" />
    <circle cx="15.5" cy="12" r="0.8" fill="currentColor" stroke="none" />
  </svg>
);

const LockIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);

export default function AlamedaLanding() {
  const router = useRouter();
  const scrollBarRef = useRef<HTMLDivElement>(null);
  const locationRef = useRef<HTMLElement>(null);
  const mapElRef = useRef<HTMLDivElement>(null);
  const mapInitRef = useRef(false);

  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Comparison tabs
  const [vsTab, setVsTab] = useState<VsKey>('price');
  const vsContent = VS_DATA[vsTab];

  // EMI state (min ₹1.50 Cr down payment)
  const [downInr, setDownInr] = useState<number>(15000000);
  const [years, setYears] = useState<number>(20);
  const emiCalc = useMemo(() => {
    const price = 39000000;
    const rate = 8.75;
    const clampedDown = Math.max(15000000, Math.min(price - 1000000, downInr));
    const loan = Math.max(0, price - clampedDown);
    const months = years * 12;
    const r = rate / 12 / 100;
    const factor = Math.pow(1 + r, months);
    const emi = Math.round((loan * r * factor) / (factor - 1));
    return {
      downLabel: formatInrCompact(clampedDown),
      loanLabel: formatInrCompact(loan),
      monthlyLabel: `₹ ${emi.toLocaleString('en-IN')}`,
    };
  }, [downInr, years]);

  // Landmarks mobile clamp
  const [isCompactViewport, setIsCompactViewport] = useState(false);
  const [showAllLandmarks, setShowAllLandmarks] = useState(false);

  // FAQ state
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  // Modals & Lightbox
  const [modalOpen, setModalOpen] = useState(false);
  const [modalTopic, setModalTopic] = useState('Request Cost Sheet');
  const [modalSpec, setModalSpec] = useState('150 Sq. Yd. Freehold Plot · ₹ 3.90 Cr*');
  const [policyOpen, setPolicyOpen] = useState(false);
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);

  // Modal form state
  const [mName, setMName] = useState('');
  const [mPhone, setMPhone] = useState('');
  const [mEmail, setMEmail] = useState('');
  const [mBudget, setMBudget] = useState(BUDGET_OPTIONS[0].value);
  const [mErrPhone, setMErrPhone] = useState('');
  const [mErrEmail, setMErrEmail] = useState('');

  // Inline inquiry form state
  const [fName, setFName] = useState('');
  const [fPhone, setFPhone] = useState('');
  const [fEmail, setFEmail] = useState('');
  const [fMode, setFMode] = useState('Cost Sheet & Price Breakup');
  const [fPlot, setFPlot] = useState('150 Sq. Yd. Freehold Plot (₹3.90 Cr*)');
  const [fBudget, setFBudget] = useState(BUDGET_OPTIONS[0].value);
  const [fErrPhone, setFErrPhone] = useState('');
  const [fErrEmail, setFErrEmail] = useState('');

  const waHref = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(WA_DEFAULT_TEXT)}`;

  const openLeadModal = (topic: string, spec?: string) => {
    setModalTopic(topic || 'Request Cost Sheet');
    setModalSpec(spec || '150 Sq. Yd. Freehold Plot · ₹ 3.90 Cr*');
    setMErrPhone('');
    setMErrEmail('');
    setModalOpen(true);
    setDrawerOpen(false);
  };

  // Scroll progress bar, header state, and compact viewport tracking
  useEffect(() => {
    const onScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      if (scrollBarRef.current) {
        scrollBarRef.current.style.transform = `scaleX(${Math.min(1, window.scrollY / max)})`;
      }
      setScrolled(window.scrollY > 60);
    };
    const onResize = () => setIsCompactViewport(window.innerWidth <= 980);
    onScroll();
    onResize();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  // Escape key handler for modals/drawer/lightbox
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setModalOpen(false);
        setPolicyOpen(false);
        setDrawerOpen(false);
        setLightboxItem(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Clean fail-safe scroll reveal animations
  useEffect(() => {
    document.documentElement.classList.add('has-anim');
    const animGroups = [
      '.statement-center > *',
      '.wide-still',
      '.indent-h2',
      '.col-meta',
      '.k-row',
      '.amenity-strip-head',
      '.amenity-card',
      '.vs-tabs',
      '.vs-col',
      '.gallery-head',
      '.gallery-card',
      '.plan-col',
      '.emi-box',
      '.loc-grid > div',
      '.faq-item',
      '.inquire-grid > *',
      '.footer-monument',
      '.footer-rera',
    ];

    const animEls: Element[] = [];
    animGroups.forEach((sel) => {
      document.querySelectorAll(sel).forEach((el, idx) => {
        if (el.classList.contains('wide-still')) el.classList.add('anim-img');
        el.classList.add('anim');
        const step = idx % 4;
        if (step > 0) el.classList.add(`anim-d${step}`);
        animEls.push(el);
      });
    });

    const showAnim = (el: Element) => {
      if (el.classList.contains('in')) return;
      el.classList.add('in');
      window.setTimeout(() => el.classList.add('settled'), 950);
    };

    let io: IntersectionObserver | null = null;
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              showAnim(entry.target);
              io?.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.01, rootMargin: '0px 0px -30px 0px' }
      );
      animEls.forEach((el) => io?.observe(el));
    } else {
      animEls.forEach(showAnim);
    }

    const revealPassed = () => {
      const limit = window.innerHeight * 0.98;
      animEls.forEach((el) => {
        if (!el.classList.contains('in') && el.getBoundingClientRect().top <= limit) {
          showAnim(el);
        }
      });
    };

    window.addEventListener('scroll', revealPassed, { passive: true });
    window.addEventListener('hashchange', revealPassed);
    revealPassed();

    return () => {
      io?.disconnect();
      window.removeEventListener('scroll', revealPassed);
      window.removeEventListener('hashchange', revealPassed);
    };
  }, []);

  // Lazy-load Leaflet map when #location approaches viewport
  useEffect(() => {
    const locEl = locationRef.current;
    if (!locEl) return;

    const initMap = () => {
      if (mapInitRef.current || !window.L || !mapElRef.current) return;
      mapInitRef.current = true;
      const L = window.L;
      const map = L.map(mapElRef.current, {
        center: [28.4024, 77.0185],
        zoom: 14,
        minZoom: 11,
        maxZoom: 18,
        scrollWheelZoom: false,
        attributionControl: false,
      });
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 }).addTo(map);
      L.circleMarker([28.4024, 77.0185], {
        radius: 10,
        fillColor: '#1C1B18',
        color: '#FFFFFF',
        weight: 3,
        fillOpacity: 1,
      })
        .addTo(map)
        .bindPopup('<strong>DLF Alameda</strong><br>Sector 73, SPR Road, Gurugram')
        .openPopup();

      const nearby: Array<{ coords: [number, number]; label: string }> = [
        { coords: [28.4055, 77.0162], label: 'SPR Road (2 min)' },
        { coords: [28.397, 76.9985], label: 'NH-48 Interchange (6 min)' },
        { coords: [28.419, 77.0435], label: 'Golf Course Ext. Road (9 min)' },
        { coords: [28.4395, 77.0405], label: 'Medanta Hospital (16 min)' },
      ];
      nearby.forEach((p) => {
        L.circleMarker(p.coords, {
          radius: 6,
          fillColor: '#57534B',
          color: '#FFFFFF',
          weight: 2,
          fillOpacity: 0.9,
        })
          .addTo(map)
          .bindPopup(p.label);
      });
    };

    const loadLeaflet = () => {
      if (window.L) {
        initMap();
        return;
      }
      if (!document.querySelector('link[data-leaflet-css]')) {
        const css = document.createElement('link');
        css.rel = 'stylesheet';
        css.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
        css.setAttribute('data-leaflet-css', '1');
        document.head.appendChild(css);
      }
      if (!document.querySelector('script[data-leaflet-js]')) {
        const script = document.createElement('script');
        script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
        script.defer = true;
        script.setAttribute('data-leaflet-js', '1');
        script.onload = initMap;
        document.head.appendChild(script);
      }
    };

    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            loadLeaflet();
            obs.disconnect();
          }
        },
        { rootMargin: '400px 0px' }
      );
      obs.observe(locEl);
      return () => obs.disconnect();
    } else {
      loadLeaflet();
    }
  }, []);

  const submitModal = (e: React.FormEvent) => {
    e.preventDefault();
    setMErrPhone('');
    setMErrEmail('');
    let ok = true;
    const phoneTrim = mPhone.trim();
    const emailTrim = mEmail.trim();
    if (!phoneTrim) {
      setMErrPhone('Mobile number is required.');
      ok = false;
    } else if (!isValidPhone(phoneTrim)) {
      setMErrPhone('Enter a valid 10-digit Indian mobile number (starts with 6 to 9).');
      ok = false;
    }
    if (emailTrim && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailTrim)) {
      setMErrEmail('Enter a valid email or leave blank.');
      ok = false;
    }
    if (!ok) return;
    try {
      sessionStorage.setItem(
        'alamedaLead',
        JSON.stringify({
          topic: modalTopic,
          name: mName.trim(),
          phone: phoneTrim,
          email: emailTrim,
          budget: mBudget,
          ...getCampaignParams(),
        })
      );
    } catch {}
    router.push('/thank-you');
  };

  const submitInline = (e: React.FormEvent) => {
    e.preventDefault();
    setFErrPhone('');
    setFErrEmail('');
    let ok = true;
    const phoneTrim = fPhone.trim();
    const emailTrim = fEmail.trim();
    if (!phoneTrim) {
      setFErrPhone('Mobile number is required.');
      ok = false;
    } else if (!isValidPhone(phoneTrim)) {
      setFErrPhone('Enter a valid 10-digit Indian mobile number (starts with 6 to 9).');
      ok = false;
    }
    if (emailTrim && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailTrim)) {
      setFErrEmail('Enter a valid email or leave blank.');
      ok = false;
    }
    if (!ok) return;
    try {
      sessionStorage.setItem(
        'alamedaLead',
        JSON.stringify({
          topic: `${fMode} · ${fPlot}`,
          name: fName.trim(),
          phone: phoneTrim,
          email: emailTrim,
          budget: fBudget,
          ...getCampaignParams(),
        })
      );
    } catch {}
    router.push('/thank-you');
  };

  const visibleLandmarks =
    isCompactViewport && !showAllLandmarks ? LANDMARKS.slice(0, 6) : LANDMARKS;

  return (
    <>
      <div className="scroll-bar" ref={scrollBarRef} aria-hidden="true" />

      {/* Sticky Header */}
      <nav className={`site-nav${scrolled ? ' scrolled' : ''}`} aria-label="Primary">
        <a className="nav-brand" href="#top" aria-label="DLF Alameda Home">
          <img className="nav-logo" src="/assets/dlf-alameda-logo.png" alt="DLF Alameda" />
        </a>
        <div className="nav-right">
          <ul className="nav-links">
            <li><a href="#why">Overview</a></li>
            <li><a href="#gallery">Gallery</a></li>
            <li><a href="#pricing">Pricing</a></li>
            <li><a href="#location">Location</a></li>
            <li><a href="#faq">FAQ</a></li>
          </ul>
          <button
            type="button"
            className="nav-cta"
            onClick={() => openLeadModal('Request Cost Sheet')}
          >
            Cost Sheet
          </button>
          <button
            type="button"
            className="nav-burger"
            aria-label="Open menu"
            aria-expanded={drawerOpen}
            aria-controls="mobileDrawer"
            onClick={() => setDrawerOpen(true)}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>
        </div>
      </nav>

      {/* Mobile & Tablet Navigation Drawer */}
      <div
        className={`mobile-drawer${drawerOpen ? ' open' : ''}`}
        id="mobileDrawer"
        role="dialog"
        aria-modal="true"
        aria-label="Site navigation"
        onClick={(e) => {
          if (e.target === e.currentTarget) setDrawerOpen(false);
        }}
      >
        <div className="drawer-panel">
          <div>
            <div className="drawer-head">
              <img className="drawer-logo" src="/assets/dlf-alameda-logo.png" alt="DLF Alameda" />
              <button
                type="button"
                className="drawer-close"
                aria-label="Close menu"
                onClick={() => setDrawerOpen(false)}
              >
                ×
              </button>
            </div>
            <ul className="drawer-links">
              {[
                { href: '#why', label: 'Overview' },
                { href: '#gallery', label: 'Gallery' },
                { href: '#pricing', label: 'Pricing & EMI' },
                { href: '#location', label: 'Location' },
                { href: '#faq', label: 'FAQ' },
                { href: '#inquire', label: 'Site Visit' },
              ].map((item) => (
                <li key={item.href}>
                  <a href={item.href} onClick={() => setDrawerOpen(false)}>
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <button
            type="button"
            className="btn btn-dark"
            style={{ width: '100%' }}
            onClick={() => openLeadModal('Request Cost Sheet')}
          >
            Request Cost Sheet
          </button>
        </div>
      </div>

      {/* 1. Full-Bleed 100vh Architectural Hero */}
      <header id="top" className="hero">
        <div className="hero-bg" aria-hidden="true" />
        <div className="hero-bottom">
          <div className="hero-left">
            <h1 className="hero-h1">
              DLF <em>Alameda</em>
            </h1>
            <span
              className="hero-kicker"
              style={{
                fontFamily: 'var(--font-sans)',
                letterSpacing: '0.04em',
                textTransform: 'none',
                fontSize: '14px',
                marginTop: '12px',
                marginBottom: 0,
              }}
            >
              Sector 73, Southern Peripheral Road, Gurugram
            </span>
          </div>
          <div className="hero-right">
            <p className="hero-desc">
              Own your own piece of DLF land inside a settled 114-acre gated township. Walk the street first, then build your home your way.
            </p>
            <div className="hero-specs">
              <div className="hero-spec-cell">
                <span>Starting Price</span>
                <strong>₹ 3.90 Cr*</strong>
              </div>
              <div className="hero-spec-cell">
                <span>Plot Size</span>
                <strong>150 Sq. Yd.</strong>
              </div>
              <div className="hero-spec-cell">
                <span>Possession</span>
                <strong>Ready Now</strong>
              </div>
            </div>
            <div className="hero-actions">
              <button
                type="button"
                className="btn btn-light"
                onClick={() => openLeadModal('Request Cost Sheet')}
              >
                Request Cost Sheet
              </button>
              <button
                type="button"
                className="btn btn-outline-light"
                onClick={() => openLeadModal('Book a Private Site Visit')}
              >
                Book Site Visit
              </button>
            </div>
          </div>
        </div>
      </header>

      <main>
        {/* 2. Centered Editorial Statement */}
        <section className="statement-sec">
          <div className="wrap">
            <div className="statement-center">
              <p
                className="statement-kicker"
                style={{ textTransform: 'none', letterSpacing: '0.02em', fontSize: '14px' }}
              >
                Freehold Plotted Township in Sector 73
              </p>
              <h2 className="statement-h2">
                Quiet avenues, clear title, and land that stays in your <em>family</em>.
              </h2>
              <div className="statement-cols">
                <p className="statement-col">
                  <strong>Built for independent living.</strong> DLF Alameda spans 114 acres directly off Southern Peripheral Road with completed tree-lined avenues, underground utilities, parks, and gated security active today.
                </p>
                <p className="statement-col">
                  <strong>Zero construction wait.</strong> Instead of paying ₹4.50 Cr+ for an under-construction high-rise apartment, step onto a ready 150 sq. yd. freehold parcel and complete registry immediately.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Full-Bleed Entrance Still */}
        <div className="wide-still">
          <img
            src="/assets/gallery-01.jpg"
            alt="DLF Alameda main entrance avenue with fluted cream columns and alameda monument wall"
          />
          <span className="wide-still-cap">Representative Visual · Main Entrance Boulevard, DLF Alameda</span>
        </div>

        {/* 4. DLF Alameda Township Highlights & Amenities */}
        <section id="why" className="arch-sec">
          <div className="wrap">
            <h2 className="indent-h2">
              What makes <em>DLF Alameda</em> Gurugram&apos;s rarest plotted address.
            </h2>

            <div className="grid-12">
              <div className="col-meta">
                <span
                  className="statement-kicker"
                  style={{ margin: 0, textTransform: 'none', letterSpacing: '0.01em', fontSize: '14px' }}
                >
                  Township Snapshot
                </span>
                <p>
                  Everything a family checks before signing for freehold land inside DLF&apos;s flagship plotted community on SPR Road.
                </p>
                <div className="township-stats">
                  {TOWNSHIP_STATS.map((s) => (
                    <div className="t-stat" key={s.value}>
                      <strong>{s.value}</strong>
                      <span>{s.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="col-main">
                <div className="k-list">
                  {TOWNSHIP_HIGHLIGHTS.map((h) => (
                    <div className="k-row" key={h.title}>
                      <div className="k-row-title">{h.title}</div>
                      <div className="k-row-desc">{h.desc}</div>
                      <div className="k-row-tag">{h.tag}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* 6 Photo Amenity Cards */}
            <div className="amenity-strip" aria-label="Township clubhouse and everyday amenities">
              <div className="amenity-strip-head">
                <h3>
                  Township clubhouse &amp; everyday <em>amenities</em>
                </h3>
                <p>Independent land ownership without giving up gated club living.</p>
              </div>
              <div className="amenity-grid">
                {AMENITIES.map((a) => (
                  <article className="amenity-card" key={a.title}>
                    <div className="amenity-img">
                      <img src={a.img} alt={a.alt} loading="lazy" />
                    </div>
                    <div className="amenity-cap">
                      <strong>{a.title}</strong>
                      <span>{a.sub}</span>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 5. Dark Inversion Band: Plot vs High-Rise */}
        <section className="dark-band">
          <div className="wrap">
            <h2 className="indent-h2">Own DLF land for less than a new SPR apartment.</h2>

            <div className="vs-tabs" role="tablist" aria-label="Compare plot and apartment">
              {(
                [
                  { key: 'price', label: 'Price & Savings' },
                  { key: 'freedom', label: 'Space & Privacy' },
                  { key: 'time', label: 'Time to Move' },
                ] as const
              ).map((t) => (
                <button
                  key={t.key}
                  type="button"
                  className="vs-tab"
                  role="tab"
                  aria-selected={vsTab === t.key}
                  onClick={() => setVsTab(t.key)}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="vs-grid">
              <article className="vs-col winner">
                <div>
                  <div className="vs-top">
                    <span className="vs-label">DLF Alameda 150 Sq. Yd. Plot</span>
                    <span className="vs-tag">{vsContent.winTag}</span>
                  </div>
                  <div className="vs-big">{vsContent.winBig}</div>
                  <p className="vs-sub">{vsContent.winSub}</p>
                  <div className="vs-bar" aria-hidden="true">
                    <div className="vs-bar-fill" style={{ width: vsContent.winBar }} />
                  </div>
                </div>
                <ul className="vs-points">
                  {vsContent.winList.map((item) => (
                    <li key={item}>
                      <span>+</span>
                      {item}
                    </li>
                  ))}
                </ul>
                <div>
                  <button
                    type="button"
                    className="btn btn-light"
                    onClick={() => openLeadModal('Get ₹3.90 Cr* Cost Sheet')}
                  >
                    Get ₹3.90 Cr* Cost Sheet
                  </button>
                </div>
              </article>

              <article className="vs-col loser">
                <div>
                  <div className="vs-top">
                    <span className="vs-label">Typical SPR 4 BHK High-Rise</span>
                    <span className="vs-tag">{vsContent.loseTag}</span>
                  </div>
                  <div className="vs-big">{vsContent.loseBig}</div>
                  <p className="vs-sub">{vsContent.loseSub}</p>
                  <div className="vs-bar" aria-hidden="true">
                    <div className="vs-bar-fill" style={{ width: vsContent.loseBar }} />
                  </div>
                </div>
                <ul className="vs-points">
                  {vsContent.loseList.map((item) => (
                    <li key={item}>
                      <span>×</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </article>
            </div>
          </div>
        </section>

        {/* 6. Staggered 2-Column Editorial Gallery */}
        <section id="gallery" className="arch-sec">
          <div className="wrap">
            <div className="gallery-head">
              <h2>Gates, avenues, and greenery.</h2>
              <p>
                Representative architectural visuals of DLF Alameda entrances, avenues, and parks. Select any frame to inspect full screen.
              </p>
            </div>

            <div className="editorial-gallery">
              {GALLERY_ITEMS.map((item) => (
                <button
                  key={item.src}
                  type="button"
                  className="gallery-card"
                  onClick={() => setLightboxItem(item)}
                >
                  <div className="gallery-img-wrap">
                    <img src={item.src} alt={item.alt} loading="lazy" />
                  </div>
                  <div className="gallery-meta">
                    <span className="gallery-title">{item.title}</span>
                    <span className="gallery-sub">{item.sub}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* 7. Plot Sizes & One-Tap EMI */}
        <section id="pricing" className="arch-sec soft">
          <div className="wrap">
            <h2 className="indent-h2">Plot sizes and monthly loan estimate.</h2>

            <div className="pricing-grid">
              <article className="plan-col featured">
                <span className="plan-tag">Featured Parcel</span>
                <h3 className="plan-title">150 Sq. Yd. Freehold Plot</h3>
                <div className="plan-price">₹ 3.90 Cr*</div>
                <p className="plan-note">Clear title · Direct registry · Ready for construction</p>
                <button
                  type="button"
                  className="btn btn-dark"
                  onClick={() =>
                    openLeadModal('150 Sq. Yd. Cost Sheet', '150 Sq. Yd. Freehold Plot · ₹ 3.90 Cr*')
                  }
                >
                  Get Cost Sheet
                </button>
              </article>

              <article className="plan-col">
                <span className="plan-tag">Estate Inventory</span>
                <h3 className="plan-title">250 to 687 Sq. Yd. Plots</h3>
                <div className="plan-price">On Request</div>
                <p className="plan-note">Park-facing and corner options along wider internal avenues</p>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() =>
                    openLeadModal(
                      'Larger Estate Plots Inquiry',
                      '250 to 687 Sq. Yd. Plots · Price On Request'
                    )
                  }
                >
                  Check Availability
                </button>
              </article>
            </div>

            <div className="emi-box">
              <div className="emi-left">
                <h3>Monthly Plot Loan Estimate</h3>
                <p className="emi-note">Indicative calculation for a ₹3.90 Cr plot at 8.75% bank rate.</p>

                <div className="emi-group">
                  <span className="emi-lbl">Down Payment (Minimum ₹1.50 Cr)</span>
                  <div className="emi-btns" role="group" aria-label="Choose down payment">
                    {DOWN_PAYMENT_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        className="emi-opt"
                        aria-pressed={downInr === opt.value}
                        onClick={() => setDownInr(opt.value)}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="emi-group">
                  <span className="emi-lbl">Repayment Tenure</span>
                  <div className="emi-btns" role="group" aria-label="Choose loan tenure">
                    {TENURE_OPTIONS.map((y) => (
                      <button
                        key={y}
                        type="button"
                        className="emi-opt"
                        aria-pressed={years === y}
                        onClick={() => setYears(y)}
                      >
                        {y} Years
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="emi-right" aria-live="polite">
                <div className="emi-hero">
                  <span className="emi-lbl">Estimated Monthly EMI</span>
                  <div className="emi-val-big">{emiCalc.monthlyLabel}</div>
                </div>
                <div className="emi-sub-grid">
                  <div>
                    <span className="emi-lbl">Down Payment</span>
                    <div className="emi-val-sm">{emiCalc.downLabel}</div>
                  </div>
                  <div>
                    <span className="emi-lbl">Loan Amount</span>
                    <div className="emi-val-sm">{emiCalc.loanLabel}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 8. Location & Zoomable Map */}
        <section id="location" className="arch-sec" ref={locationRef}>
          <div className="wrap">
            <div className="loc-grid">
              <div>
                <p className="statement-kicker" style={{ marginBottom: '10px' }}>
                  Sector 73 · SPR Road, Gurugram
                </p>
                <h2
                  className="gallery-head"
                  style={{
                    marginBottom: '14px',
                    fontFamily: 'var(--font-serif)',
                    fontWeight: 400,
                    fontSize: 'clamp(38px, 4.8vw, 64px)',
                    lineHeight: 1.04,
                    letterSpacing: '-0.025em',
                  }}
                >
                  Nearby locations &amp; connectivity.
                </h2>
                <p style={{ margin: 0, color: 'var(--ink-soft)', fontSize: '15px' }}>
                  400 metres off SPR Road, with direct access to NH-48, schools, hospitals, and major office hubs.
                </p>
                <div className="landmark-list">
                  {visibleLandmarks.map((l) => (
                    <div className="landmark-row" key={l.name}>
                      <div>
                        <span className="landmark-name">{l.name}</span>
                        <span className="landmark-note">{l.note}</span>
                      </div>
                      <div className="landmark-time">
                        <span className="landmark-min">{l.time}</span>
                        <span className="landmark-km">{l.km}</span>
                      </div>
                    </div>
                  ))}
                </div>
                {isCompactViewport && (
                  <button
                    type="button"
                    className="btn btn-outline"
                    style={{ width: '100%', marginTop: '12px' }}
                    onClick={() => setShowAllLandmarks((v) => !v)}
                  >
                    {showAllLandmarks
                      ? 'Show fewer places'
                      : `Show all ${LANDMARKS.length} nearby places`}
                  </button>
                )}
              </div>

              <div className="map-shell">
                <div
                  id="alamedaMap"
                  ref={mapElRef}
                  role="region"
                  aria-label="Interactive zoomable map of DLF Alameda, Sector 73, Gurugram"
                />
                <span className="map-note">Use + / - to zoom · DLF Alameda, Sector 73</span>
              </div>
            </div>
          </div>
        </section>

        {/* 9. 6-Item Hairline FAQ */}
        <section id="faq" className="arch-sec soft">
          <div className="wrap">
            <h2 className="indent-h2">Straight answers before you visit.</h2>
            <div className="faq-grid">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div className="faq-item" data-open={String(isOpen)} key={item.q}>
                    <button
                      type="button"
                      className="faq-btn"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    >
                      <span>{item.q}</span>
                      <span className="faq-icon" aria-hidden="true">
                        +
                      </span>
                    </button>
                    <div className="faq-body">
                      <div className="faq-inner">
                        <p>{item.a}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 10. Private Site Visit & Cost Sheet Inquiry */}
        <section id="inquire" className="arch-sec">
          <div className="wrap">
            <div className="inquire-grid">
              <div>
                <p className="statement-kicker" style={{ marginBottom: '12px' }}>
                  Private Walkthrough &amp; Cost Sheet
                </p>
                <h2
                  style={{
                    margin: '0 0 16px',
                    fontFamily: 'var(--font-serif)',
                    fontWeight: 400,
                    fontSize: 'clamp(34px, 4.2vw, 56px)',
                    lineHeight: 1.05,
                  }}
                >
                  Walk the plot before you decide.
                </h2>
                <p style={{ margin: 0, fontSize: '15.5px', color: 'var(--ink-soft)', maxWidth: '44ch' }}>
                  Request the block-wise 150 sq. yd. availability and full cost breakup, or schedule a guided walkthrough in Sector 73.
                </p>
                <ul className="inquire-points">
                  <li>Complete price breakup including stamp duty and registry</li>
                  <li>Current 150 sq. yd., corner, and park-facing plot list</li>
                  <li>Guided visit through completed avenues and available streets</li>
                </ul>
              </div>

              <form className="lead-form" onSubmit={submitInline} noValidate>
                <div className="field">
                  <label htmlFor="fullName">Full Name</label>
                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    placeholder="Your full name"
                    autoComplete="name"
                    value={fName}
                    onChange={(e) => setFName(e.target.value)}
                    required
                  />
                  <span className="form-err" />
                </div>

                <div className="field">
                  <label htmlFor="phone">Mobile Number *</label>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    placeholder="+91 98XXX XXXXX"
                    autoComplete="tel"
                    value={fPhone}
                    onChange={(e) => setFPhone(e.target.value)}
                    required
                  />
                  <span className="form-err">{fErrPhone}</span>
                </div>

                <div className="field">
                  <label htmlFor="email">Email (Optional)</label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="you@domain.com"
                    autoComplete="email"
                    value={fEmail}
                    onChange={(e) => setFEmail(e.target.value)}
                  />
                  <span className="form-err">{fErrEmail}</span>
                </div>

                <div className="field">
                  <label htmlFor="visitMode">Preferred Next Step</label>
                  <select
                    id="visitMode"
                    name="visitMode"
                    value={fMode}
                    onChange={(e) => setFMode(e.target.value)}
                  >
                    <option value="Cost Sheet & Price Breakup">Cost Sheet &amp; Price Breakup</option>
                    <option value="On-Site Walkthrough">On-Site Walkthrough</option>
                    <option value="Private Video Briefing">Private Video Briefing</option>
                  </select>
                </div>

                <div className="field full">
                  <label htmlFor="plotPref">Plot Size</label>
                  <select
                    id="plotPref"
                    name="plotPref"
                    value={fPlot}
                    onChange={(e) => setFPlot(e.target.value)}
                  >
                    <option value="150 Sq. Yd. Freehold Plot (₹3.90 Cr*)">
                      150 Sq. Yd. Freehold Plot (₹3.90 Cr*)
                    </option>
                    <option value="Larger Estate Plot (250 to 687 Sq. Yd.)">
                      Larger Estate Plot (250 to 687 Sq. Yd.)
                    </option>
                  </select>
                </div>

                <div className="field full">
                  <label>Indicative Budget Bracket</label>
                  <div className="budget-pills" role="group" aria-label="Select indicative budget">
                    {BUDGET_OPTIONS.map((b) => (
                      <button
                        key={b.value}
                        type="button"
                        className="budget-pill"
                        aria-pressed={fBudget === b.value}
                        onClick={() => setFBudget(b.value)}
                      >
                        {b.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="field full">
                  <button type="submit" className="btn btn-dark" style={{ width: '100%' }}>
                    Send Request
                  </button>
                  <div className="trust-note">
                    <LockIcon />
                    <span>
                      Your information is secure and confidential ·{' '}
                      <button
                        type="button"
                        className="policy-trigger"
                        onClick={() => setPolicyOpen(true)}
                      >
                        Privacy Policy
                      </button>
                    </span>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </section>
      </main>

      {/* 11. Obsidian Editorial Footer */}
      <footer>
        <div className="wrap">
          <div className="footer-monument">
            DLF Alameda
            <span>Sector 73 · SPR Road · Gurugram</span>
          </div>
          <div className="footer-meta">
            <img className="footer-logo" src="/assets/dlf-alameda-logo.png" alt="DLF Alameda" />
            <span>Freehold Plotted Colony · 150 Sq. Yd. Starting ₹3.90 Cr*</span>
          </div>
          <div className="footer-rera">
            <strong>Channel Partner Disclaimer &amp; RERA Disclosure:</strong> This website is operated by an independent real estate advisory and authorized marketing partner for information, price discovery, and site visit coordination in DLF Alameda, Sector 73, Gurugram. It is <strong>not</strong> the official website of DLF Limited. Project HRERA Reference Numbers: <strong>RC/REP/HARERA/GGM/491/223/2021/59</strong> (dated 21.09.2021) and <strong>GGM/632/364/2022/107</strong> (verifiable at{' '}
            <a href="https://haryanarera.gov.in/" target="_blank" rel="noopener noreferrer">
              haryanarera.gov.in
            </a>
            ).
          </div>
          <p className="footer-disc">
            Indicative pricing, down payment tiers, and EMI estimates are for planning reference only and remain subject to plot orientation, live resale availability, and statutory charges. Architectural visuals shown on this page are representative depictions for illustration; buyers are advised to inspect the physical plot and title documents in Sector 73 during a guided walkthrough.
          </p>
          <div className="footer-links">
            <button type="button" className="policy-trigger" onClick={() => setPolicyOpen(true)}>
              View Privacy Policy
            </button>
            <span aria-hidden="true">·</span>
            <Link href="/privacy-policy">Full Privacy Policy &amp; Disclaimer Page</Link>
          </div>
        </div>
      </footer>

      {/* Desktop-Only Bottom-Right WhatsApp Bar */}
      <a
        className="wa-desktop-bar"
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
      >
        <WhatsAppBubbleIcon size={20} />
        <span>Chat on WhatsApp</span>
      </a>

      {/* Mobile & Tablet Floating Bottom Strip: Call on Left, WhatsApp on Right */}
      <div className="mobile-sticky-bar" aria-label="Quick contact">
        <a className="sticky-cta call" href={`tel:${CALL_TEL}`}>
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
          </svg>
          <span>Call Now</span>
        </a>
        <a className="sticky-cta wa" href={waHref} target="_blank" rel="noopener noreferrer">
          <WhatsAppBubbleIcon size={19} />
          <span>WhatsApp</span>
        </a>
      </div>

      {/* Popup Lead Modal */}
      <div
        className={`modal-backdrop${modalOpen ? ' open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modalTitle"
        onClick={(e) => {
          if (e.target === e.currentTarget) setModalOpen(false);
        }}
      >
        <div className="modal-card">
          <button
            type="button"
            className="modal-close"
            aria-label="Close popup"
            onClick={() => setModalOpen(false)}
          >
            ×
          </button>
          <img className="modal-logo" src="/assets/dlf-alameda-logo.png" alt="DLF Alameda" />
          <div className="modal-spec">{modalSpec}</div>
          <h3 className="modal-title" id="modalTitle">
            {modalTopic}
          </h3>
          <p className="modal-sub">
            Share your number to receive the full price breakup and private visit slots.
          </p>

          <form className="modal-form" onSubmit={submitModal} noValidate>
            <div className="field">
              <label htmlFor="mName">Name</label>
              <input
                id="mName"
                name="mName"
                type="text"
                placeholder="Your name"
                autoComplete="name"
                value={mName}
                onChange={(e) => setMName(e.target.value)}
              />
              <span className="form-err" />
            </div>

            <div className="field">
              <label htmlFor="mPhone">Mobile Number *</label>
              <input
                id="mPhone"
                name="mPhone"
                type="tel"
                inputMode="numeric"
                maxLength={14}
                placeholder="10-digit mobile number"
                autoComplete="tel"
                value={mPhone}
                onChange={(e) => setMPhone(e.target.value)}
                required
              />
              <span className="form-err">{mErrPhone}</span>
            </div>

            <div className="field">
              <label>Indicative Budget *</label>
              <div className="budget-pills" role="group" aria-label="Select indicative budget">
                {BUDGET_OPTIONS.map((b) => (
                  <button
                    key={b.value}
                    type="button"
                    className="budget-pill"
                    aria-pressed={mBudget === b.value}
                    onClick={() => setMBudget(b.value)}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="field">
              <label htmlFor="mEmail">Email (Optional)</label>
              <input
                id="mEmail"
                name="mEmail"
                type="email"
                placeholder="you@domain.com"
                autoComplete="email"
                value={mEmail}
                onChange={(e) => setMEmail(e.target.value)}
              />
              <span className="form-err">{mErrEmail}</span>
            </div>

            <button type="submit" className="btn btn-dark" style={{ width: '100%' }}>
              Submit Request
            </button>

            <div className="trust-note">
              <LockIcon />
              <span>
                Your information is secure and confidential ·{' '}
                <button
                  type="button"
                  className="policy-trigger"
                  onClick={() => setPolicyOpen(true)}
                >
                  Privacy Policy
                </button>
              </span>
            </div>
          </form>
        </div>
      </div>

      {/* Privacy Policy Modal */}
      <div
        className={`modal-backdrop${policyOpen ? ' open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="policyModalTitle"
        onClick={(e) => {
          if (e.target === e.currentTarget) setPolicyOpen(false);
        }}
      >
        <div className="modal-card policy-modal-card">
          <button
            type="button"
            className="modal-close"
            aria-label="Close privacy policy"
            onClick={() => setPolicyOpen(false)}
          >
            ×
          </button>
          <h3
            id="policyModalTitle"
            style={{
              margin: '0 0 12px',
              fontFamily: 'var(--font-serif)',
              fontWeight: 400,
              fontSize: '26px',
            }}
          >
            Privacy Policy &amp; Channel Partner Disclosure
          </h3>
          <p style={{ fontSize: '14px', color: 'var(--ink-soft)' }}>
            <strong>Channel Partner Notice:</strong> This website is managed by an independent real estate advisory and authorized marketing partner for DLF Alameda, Sector 73, Gurugram. It is not the official website of DLF Limited. Project HRERA reference numbers: <strong>RC/REP/HARERA/GGM/491/223/2021/59</strong> (dated 21.09.2021) and <strong>GGM/632/364/2022/107</strong> (haryanarera.gov.in).
          </p>
          <p style={{ fontSize: '14px', color: 'var(--ink-soft)' }}>
            <strong>Confidentiality:</strong> We collect only the contact details and budget preferences you submit so our advisory desk can share the requested cost sheet and arrange a site visit. Your number is never sold to unrelated third parties.
          </p>
          <p style={{ fontSize: '14px', color: 'var(--ink-soft)' }}>
            <strong>Representative Visuals:</strong> Architectural visuals on this page are representative depictions for illustration. Buyers are advised to inspect the physical plot and title deeds in Sector 73.
          </p>
          <p style={{ marginTop: '16px' }}>
            <Link href="/privacy-policy" style={{ fontWeight: 600, textDecoration: 'underline' }}>
              Open full Privacy Policy page
            </Link>
          </p>
        </div>
      </div>

      {/* Lightbox */}
      <div
        className={`modal-backdrop${lightboxItem ? ' open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="lbTitle"
        onClick={(e) => {
          if (e.target === e.currentTarget) setLightboxItem(null);
        }}
      >
        {lightboxItem && (
          <div className="lightbox-panel">
            <img src={lightboxItem.src} alt={lightboxItem.alt} />
            <div className="lightbox-bar">
              <div>
                <strong
                  id="lbTitle"
                  style={{
                    display: 'block',
                    fontFamily: 'var(--font-serif)',
                    fontWeight: 400,
                    fontSize: '22px',
                  }}
                >
                  {lightboxItem.title}
                </strong>
                <span style={{ fontSize: '14px', color: 'var(--ink-soft)' }}>
                  {lightboxItem.desc}
                </span>
              </div>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setLightboxItem(null)}
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
