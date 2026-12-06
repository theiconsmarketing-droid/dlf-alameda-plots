'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { trackContact, trackModalOpen, type EnquiryOffer } from '@/lib/measurement';
import {
  ACTUAL_PLOT_PHOTOS,
  CALL_TEL,
  FAQ_ITEMS,
  GALLERY_ITEMS,
  LANDMARKS,
  TOWNSHIP_HIGHLIGHTS,
  WA_DEFAULT_TEXT,
  WA_NUMBER,
  type GalleryItem,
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

const PhoneIcon = ({ size = 15 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
  </svg>
);

const DISPLAY_PHONE = '+91 98736 44525';

export default function AlamedaLanding() {
  const sendingLead = useRef(false);
  const scrollBarRef = useRef<HTMLDivElement>(null);
  const locationRef = useRef<HTMLElement>(null);
  const mapElRef = useRef<HTMLDivElement>(null);
  const mapInitRef = useRef(false);

  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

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

  // Modal form state (Name + Mobile only)
  const [mName, setMName] = useState('');
  const [mPhone, setMPhone] = useState('');
  const [mErrPhone, setMErrPhone] = useState('');

  // Inline inquiry form state (Name + Mobile + Next Step)
  const [fName, setFName] = useState('');
  const [fPhone, setFPhone] = useState('');
  const [fMode, setFMode] = useState('Cost Sheet & Price Breakup');
  const [fErrPhone, setFErrPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const resetOnRestore = (event: PageTransitionEvent) => {
      if (event.persisted) {
        sendingLead.current = false;
        setSubmitting(false);
      }
    };
    window.addEventListener('pageshow', resetOnRestore);
    return () => window.removeEventListener('pageshow', resetOnRestore);
  }, []);

  const waHref = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(WA_DEFAULT_TEXT)}`;

  const openLeadModal = (offer: EnquiryOffer, topic: string, spec?: string) => {
    if (!modalOpen) trackModalOpen(offer);
    setModalTopic(topic || 'Request Cost Sheet');
    setModalSpec(spec || '150 Sq. Yd. Freehold Plot · ₹ 3.90 Cr*');
    setMErrPhone('');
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

  // Prevent right-click save & drag-save on images and video
  useEffect(() => {
    const isProtectedMedia = (target: EventTarget | null): boolean => {
      if (!(target instanceof Element)) return false;
      return Boolean(
        target.closest('img, video, .gallery-img-wrap, .amenity-img, .wide-still, .video-media-wrap, .lightbox-panel')
      );
    };
    const blockContext = (e: MouseEvent) => {
      if (isProtectedMedia(e.target)) e.preventDefault();
    };
    const blockDrag = (e: DragEvent) => {
      if (isProtectedMedia(e.target)) e.preventDefault();
    };
    document.addEventListener('contextmenu', blockContext);
    document.addEventListener('dragstart', blockDrag);
    return () => {
      document.removeEventListener('contextmenu', blockContext);
      document.removeEventListener('dragstart', blockDrag);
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
      '.highlight-card',
      '.amenity-strip-head',
      '.amenity-card',
      '.actual-plot-card',
      '.video-stage-shell',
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

  const dispatchLead = async (payload: {
    topic: string;
    name: string;
    phone: string;
    nextStep?: string;
    formSource: string;
  }) => {
    if (sendingLead.current) return;
    sendingLead.current = true;
    const campaign = getCampaignParams();
    const leadData = {
      ...payload,
      pageUrl: typeof window !== 'undefined' ? window.location.href : 'https://alamedaplotsbydlf.in',
      ...campaign,
    };

    setSubmitting(true);
    try {
      const response = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(leadData),
      });
      const result = await response.json();
      if (!response.ok || result?.ok !== true) {
        throw new Error('Unconfirmed lead');
      }
    } catch {
      const setError = payload.formSource === 'Popup Lead Modal' ? setMErrPhone : setFErrPhone;
      setError('We could not confirm your request. Please try again or contact us on WhatsApp.');
      sendingLead.current = false;
      setSubmitting(false);
      return;
    }
    try {
      sessionStorage.setItem('alamedaLead', JSON.stringify({ name: payload.name, phone: payload.phone, topic: payload.topic }));
    } catch {}
    // A document navigation lets the server consume the one-time confirmation cookie.
    window.location.assign('/thank-you');
  };

  const submitModal = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;
    setMErrPhone('');
    const phoneTrim = mPhone.trim();
    if (!phoneTrim) {
      setMErrPhone('Mobile number is required.');
      return;
    }
    if (!isValidPhone(phoneTrim)) {
      setMErrPhone('Enter a valid 10-digit Indian mobile number (starts with 6 to 9).');
      return;
    }
    await dispatchLead({
      topic: modalTopic,
      name: mName.trim(),
      phone: phoneTrim,
      nextStep: modalTopic,
      formSource: 'Popup Lead Modal',
    });
  };

  const submitInline = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;
    setFErrPhone('');
    const phoneTrim = fPhone.trim();
    if (!phoneTrim) {
      setFErrPhone('Mobile number is required.');
      return;
    }
    if (!isValidPhone(phoneTrim)) {
      setFErrPhone('Enter a valid 10-digit Indian mobile number (starts with 6 to 9).');
      return;
    }
    await dispatchLead({
      topic: `${fMode} · 150 Sq. Yd. Freehold Plot`,
      name: fName.trim(),
      phone: phoneTrim,
      nextStep: fMode,
      formSource: 'Inline Inquiry Form',
    });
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
          <a
            className="nav-phone"
            href={`tel:${CALL_TEL}`}
            onClick={() => trackContact({ event: 'click_phone', contact_placement: 'header_nav' })}
          >
            <PhoneIcon size={14} />
            <span>{DISPLAY_PHONE}</span>
          </a>
          <button
            type="button"
            className="nav-cta"
            onClick={() => openLeadModal('cost_sheet', 'Request Cost Sheet')}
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
                { href: '#pricing', label: 'Pricing & Deal' },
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
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <a
              className="btn btn-outline drawer-phone-link"
              href={`tel:${CALL_TEL}`}
              onClick={() => {
                trackContact({ event: 'click_phone', contact_placement: 'mobile_drawer' });
                setDrawerOpen(false);
              }}
            >
              <PhoneIcon size={16} />
              <span>{DISPLAY_PHONE}</span>
            </a>
            <button
              type="button"
              className="btn btn-dark"
              style={{ width: '100%' }}
              onClick={() => openLeadModal('cost_sheet', 'Request Cost Sheet')}
            >
              Request Cost Sheet
            </button>
          </div>
        </div>
      </div>

      {/* 1. Full-Bleed 100vh Architectural Hero */}
      <header id="top" className="hero">
        <div className="hero-bg" aria-hidden="true" />
        <div className="hero-bottom">
          <div className="hero-left">
            <div className="hero-offer-highlight hero-offer-mobile">
              <span className="hero-offer-tag">Exclusive Offer</span>
              <p className="hero-below-market">Below Market Price</p>
            </div>
            <h1 className="hero-h1">
              DLF <em>Alameda</em>
            </h1>
            <span
              className="hero-kicker"
              style={{
                fontFamily: 'var(--font-sans)',
                fontWeight: 600,
                letterSpacing: '0.03em',
                textTransform: 'none',
                fontSize: '15px',
                color: 'rgba(255, 255, 255, 0.92)',
                marginTop: '12px',
                marginBottom: 0,
              }}
            >
              Sector 73, Gurugram
            </span>
          </div>
          <div className="hero-right">
            <div className="hero-offer-highlight hero-offer-desktop">
              <span className="hero-offer-tag">Exclusive Offer</span>
              <p className="hero-below-market">Below Market Price</p>
            </div>
            <ul className="hero-bullets">
              <li>Ready-to-build 150 sq. yd. freehold plots</li>
              <li>Just ₹3.90 Cr* (₹2.60 Lakh / Sq. Yd.)</li>
              <li>Inside DLF&apos;s settled 114-acre gated township</li>
            </ul>
            <div className="hero-specs">
              <div className="hero-spec-cell">
                <span>At Just</span>
                <strong>₹ 3.90 Cr*</strong>
                <small className="hero-spec-sub">₹2.60 Lakh / Sq. Yd.</small>
              </div>
              <div className="hero-spec-cell">
                <span>Plot Size</span>
                <strong>150 Sq. Yd.</strong>
                <small className="hero-spec-sub">Ready to Build</small>
              </div>
              <div className="hero-spec-cell">
                <span>Availability</span>
                <strong>Last 7 Plots</strong>
                <small className="hero-spec-sub">Available Now</small>
              </div>
            </div>
            <div className="hero-actions">
              <button
                type="button"
                className="btn btn-light"
                onClick={() => openLeadModal('cost_sheet', 'Request Cost Sheet')}
              >
                Request Cost Sheet
              </button>
              <button
                type="button"
                className="btn btn-outline-light"
                onClick={() => openLeadModal('site_visit', 'Book a Private Site Visit')}
              >
                Book Site Visit
              </button>
            </div>
          </div>
        </div>
      </header>

      <main>
        {/* 2. Unified Section Directly Below Hero: Ready-to-Build Statement + 2 Columns + Actual 150 Sq. Yd. Plot Views */}
        <section id="actual-plots" className="statement-sec">
          <div className="wrap">
            <div className="statement-center">
              <p
                className="statement-kicker"
                style={{ textTransform: 'none', letterSpacing: '0.02em', fontSize: '14px' }}
              >
                150 Sq. Yd. Freehold Plots in Sector 73
              </p>
              <h2 className="statement-h2">
                Ready-to-build 150 sq. yd. <em>plots</em> inside Gurugram&apos;s finest DLF township.
              </h2>
              <div className="statement-cols">
                <p className="statement-col">
                  <strong>Ready-to-build 150 sq. yd. plots.</strong> Every parcel in DLF Alameda comes with clear demarcation, wide tree-lined avenues, underground utilities, landscaped parks, and 24x7 gated security.
                </p>
                <p className="statement-col">
                  <strong>Exclusive below-market pricing.</strong> Secure a 150 sq. yd. freehold plot at just ₹2.60 Lakh / Sq. Yd. (₹3.90 Cr*) against ₹3.50 Lakh / Sq. Yd. market fair value. Last 7 plots available.
                </p>
              </div>
            </div>

            <p
              style={{
                textAlign: 'center',
                margin: 'clamp(36px, 5vw, 56px) 0 18px',
                fontFamily: 'var(--font-sans)',
                fontSize: '13.5px',
                fontWeight: 600,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                color: 'var(--accent)',
              }}
            >
              Actual Site Images · 4 × 150 Sq. Yd. Plot Mapping (1 to 4)
            </p>

            <div className="plot-map-wide">
              <img
                src="/assets/plot-actual-04.jpg"
                alt="Wide frontage view divided into 4 contiguous 150 sq. yd. plots (Plot 1 to Plot 4) in DLF Alameda, Sector 73"
                loading="lazy"
              />
              <span className="plot-map-badge">
                Actual Site Image · Divided Into 4 × 150 Sq. Yd. Plots
              </span>
              <div className="plot-map-divisions" role="group" aria-label="4 contiguous 150 sq. yd. plot divisions">
                {ACTUAL_PLOT_PHOTOS.map((item) => (
                  <button
                    key={item.plotNo}
                    type="button"
                    className="plot-map-zone"
                    onClick={() => setLightboxItem(item)}
                  >
                    <span className="plot-zone-pill">Plot {item.plotNo}</span>
                    <span className="plot-zone-size">150 Sq. Yd.</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="actual-plots-grid">
              {ACTUAL_PLOT_PHOTOS.map((item) => (
                <button
                  key={item.src}
                  type="button"
                  className="gallery-card actual-plot-card"
                  onClick={() => setLightboxItem(item)}
                >
                  <div className="gallery-img-wrap">
                    <span className="plot-card-num">0{item.plotNo}</span>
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

        {/* 3. Full-Bleed Entrance Still */}
        <div className="wide-still">
          <img
            src="/assets/gallery-01.jpg"
            alt="DLF Alameda main entrance avenue with fluted cream columns and alameda monument wall"
          />
          <span className="wide-still-cap">Representative Visual · Main Entrance Boulevard, DLF Alameda</span>
        </div>

        {/* 4. DLF Alameda Highlights: Headline -> Construction Timelapse Video -> 6 Highlight Points -> Amenities */}
        <section id="why" className="arch-sec">
          <div className="wrap">
            <h2 className="indent-h2">
              What makes <em>DLF Alameda</em> Gurugram&apos;s rarest plotted address.
            </h2>

            <div id="build-vision" className="video-stage-shell light">
              <div className="video-media-wrap">
                <video
                  className="build-video"
                  src="/assets/plot-construction.mp4"
                  poster="/assets/plot-construction-poster.jpg"
                  autoPlay
                  muted
                  loop
                  playsInline
                  controls
                  controlsList="nodownload noplaybackrate"
                  disablePictureInPicture
                  disableRemotePlayback
                  preload="metadata"
                  onContextMenu={(e) => e.preventDefault()}
                />
                <span className="video-impression-badge">
                  Artist&apos;s Impression · Indicative Concept Only
                </span>
              </div>
              <div className="video-stage-bar">
                <div>
                  <div className="video-stages">
                    <span>Ready Plot</span>
                    <span aria-hidden="true">→</span>
                    <span>Foundation</span>
                    <span aria-hidden="true">→</span>
                    <span>Structure</span>
                    <span aria-hidden="true">→</span>
                    <span>Facade</span>
                    <span aria-hidden="true">→</span>
                    <span>Finished Home</span>
                  </div>
                  <p className="video-disclaimer-note">
                    Artist&apos;s impression for conceptual reference only; not an actual construction render. Buyers build according to approved plans and local bylaws.
                  </p>
                </div>
                <button
                  type="button"
                  className="btn btn-dark"
                  onClick={() =>
                    openLeadModal('cost_sheet', '150 Sq. Yd. Cost Sheet', '150 Sq. Yd. Freehold Plot · ₹ 3.90 Cr*')
                  }
                >
                  Request 150 Sq. Yd. Cost Sheet
                </button>
              </div>
            </div>

            <div className="highlights-grid">
              {TOWNSHIP_HIGHLIGHTS.map((h) => (
                <article className="highlight-card" key={h.title}>
                  <div className="highlight-card-top">
                    <span className="highlight-metric">{h.metric}</span>
                    <span className="k-row-tag">{h.tag}</span>
                  </div>
                  <h3 className="highlight-title">{h.title}</h3>
                  <p className="highlight-desc">{h.desc}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 5. Staggered 2-Column Editorial Township Gallery */}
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

        {/* 6. 150 Sq. Yd. Exclusive Deal & Market Value Comparison */}
        <section id="pricing" className="arch-sec soft">
          <div className="wrap">
            <h2 className="indent-h2">Below market value pricing comparison.</h2>

            <div className="plan-single">
              <div className="plan-single-info">
                <span className="plan-tag">Last 7 Plots Available · Sector 73</span>
                <h3 className="plan-title">150 Sq. Yd. Freehold Plot</h3>
                <div className="plan-price">At just ₹ 3.90 Cr*</div>
                <p className="plan-note" style={{ marginBottom: 0 }}>
                  ₹2.60 Lakh / Sq. Yd. · Clear HRERA title · Ready to build
                </p>
              </div>
              <div className="plan-single-actions">
                <button
                  type="button"
                  className="btn btn-dark"
                  onClick={() =>
                    openLeadModal('cost_sheet', '150 Sq. Yd. Cost Sheet', '150 Sq. Yd. Freehold Plot · ₹ 3.90 Cr*')
                  }
                >
                  Get 150 Sq. Yd. Cost Sheet
                </button>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() =>
                    openLeadModal('site_visit', 'Book 150 Sq. Yd. Site Visit', '150 Sq. Yd. Freehold Plot · ₹ 3.90 Cr*')
                  }
                >
                  Book Site Visit
                </button>
              </div>
            </div>

            <div className="deal-compare-box">
              <div className="deal-compare-left">
                <span className="deal-kicker">Today&apos;s Value Breakdown</span>
                <h3>Market Fair Value vs. Today&apos;s Exclusive Deal</h3>
                <p className="deal-sub">
                  Save ₹90,000 per sq. yd. on ready-to-build 150 sq. yd. plots in Sector 73 while the last 7 plots remain open.
                </p>

                <div className="deal-rows">
                  <div className="deal-row muted">
                    <div>
                      <span className="deal-row-lbl">Market Fair Value</span>
                      <span className="deal-row-note">Prevailing Sector 73 rate</span>
                    </div>
                    <div className="deal-row-val">
                      <strong>₹ 3.50 Lakh</strong>
                      <span>/ Sq. Yd. (₹5.25 Cr)</span>
                    </div>
                  </div>
                  <div className="deal-row active">
                    <div>
                      <span className="deal-row-lbl">Today&apos;s Deal At</span>
                      <span className="deal-row-note">Exclusive direct plot offer</span>
                    </div>
                    <div className="deal-row-val">
                      <strong>₹ 2.60 Lakh</strong>
                      <span>/ Sq. Yd. (₹3.90 Cr*)</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="deal-compare-right">
                <span className="deal-pill">Exclusive Benefit</span>
                <div className="deal-save-big">₹ 1.35 Cr</div>
                <p className="deal-math">
                  ₹90,000 / Sq. Yd. × 150 Sq. Yd. below market price
                </p>
                <div className="deal-mini-grid">
                  <div>
                    <span>Plot Size</span>
                    <strong>150 Sq. Yd.</strong>
                  </div>
                  <div>
                    <span>Status</span>
                    <strong>Last 7 Plots</strong>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-light"
                  style={{ width: '100%' }}
                  onClick={() =>
                    openLeadModal('price_enquiry', 'Lock Exclusive ₹3.90 Cr* Deal', '₹2.60 Lakh / Sq. Yd. · 150 Sq. Yd.')
                  }
                >
                  Lock Below-Market Price
                </button>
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
                  Request the full 150 sq. yd. cost breakup at ₹2.60 Lakh / Sq. Yd. or schedule a guided walkthrough in Sector 73 while the last 7 plots remain available.
                </p>
                <ul className="inquire-points">
                  <li>Complete price breakup at ₹3.90 Cr* (₹2.60 Lakh / Sq. Yd.)</li>
                  <li>Availability across the last 7 ready-to-build 150 sq. yd. plots</li>
                  <li>Guided visit through completed avenues and Plot 1 to 4 frontage</li>
                </ul>
                <a
                  className="inquire-phone-link"
                  href={`tel:${CALL_TEL}`}
                  onClick={() => trackContact({ event: 'click_phone', contact_placement: 'inquire' })}
                >
                  <PhoneIcon size={16} />
                  <span>Direct Call: {DISPLAY_PHONE}</span>
                </a>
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

                <div className="field full">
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
                  <button
                    type="submit"
                    className="btn btn-dark"
                    style={{ width: '100%' }}
                    disabled={submitting}
                  >
                    {submitting ? 'Sending...' : 'Send Request'}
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
            <div className="footer-meta-right">
              <span>Freehold Plotted Colony · 150 Sq. Yd. At Just ₹3.90 Cr*</span>
              <a
                className="footer-phone-link"
                href={`tel:${CALL_TEL}`}
                onClick={() => trackContact({ event: 'click_phone', contact_placement: 'footer' })}
              >
                <PhoneIcon size={14} />
                <span>{DISPLAY_PHONE}</span>
              </a>
            </div>
          </div>
          <div className="footer-rera">
            <strong>Channel Partner Disclaimer &amp; RERA Disclosure:</strong> This website is operated by <strong>ICONS</strong>, an authorized real estate channel partner (Agent RERA Registration No.: <strong>HRERA-PKL-REA-730-2021</strong>, dated 24.12.2021, HRERA Panchkula), for information, price discovery, and site visit coordination in DLF Alameda, Sector 73, Gurugram. It is <strong>not</strong> the official website of DLF Limited. Project HRERA Reference Numbers: <strong>RC/REP/HARERA/GGM/491/223/2021/59</strong> (dated 21.09.2021) and <strong>GGM/632/364/2022/107</strong> (verifiable at{' '}
            <a href="https://haryanarera.gov.in/" target="_blank" rel="noopener noreferrer">
              haryanarera.gov.in
            </a>
            ).
          </div>
          <p className="footer-disc">
            Indicative pricing and market value comparisons are for reference only and remain subject to plot availability and statutory charges. Architectural visuals and the construction timelapse video shown on this page are artist&apos;s impressions for illustration only and are not actual developer renders; buyers are advised to visit Sector 73 and verify original title documents during a guided walkthrough.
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
        onClick={() => trackContact({ event: 'click_whatsapp', contact_placement: 'desktop_floating' })}
      >
        <WhatsAppBubbleIcon size={20} />
        <span>Chat on WhatsApp</span>
      </a>

      {/* Mobile & Tablet Floating Bottom Strip: Call on Left, WhatsApp on Right */}
      <div className="mobile-sticky-bar" aria-label="Quick contact">
        <a className="sticky-cta call" onClick={() => trackContact({ event: 'click_phone', contact_placement: 'mobile_sticky' })} href={`tel:${CALL_TEL}`}>
          <PhoneIcon size={16} />
          <span>{DISPLAY_PHONE}</span>
        </a>
        <a className="sticky-cta wa" onClick={() => trackContact({ event: 'click_whatsapp', contact_placement: 'mobile_sticky' })} href={waHref} target="_blank" rel="noopener noreferrer">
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
        <div className="modal-card modal-lead-card">
          <div className="modal-head-dark">
            <img className="modal-logo" src="/assets/dlf-alameda-logo.png" alt="DLF Alameda" />
            <button
              type="button"
              className="modal-close"
              aria-label="Close popup"
              onClick={() => setModalOpen(false)}
            >
              ×
            </button>
          </div>
          <div className="modal-body-pad">
            <div className="modal-spec">{modalSpec}</div>
            <h3 className="modal-title" id="modalTitle">
              {modalTopic}
            </h3>
            <p className="modal-sub">
              Share your name and mobile number to receive the full price breakup and private visit slots.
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

              <button
                type="submit"
                className="btn btn-dark"
                style={{ width: '100%' }}
                disabled={submitting}
              >
                {submitting ? 'Submitting...' : 'Submit Request'}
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
            <strong>Channel Partner Notice:</strong> This website is managed by <strong>ICONS</strong>, an authorized real estate channel partner (Agent RERA Registration No.: <strong>HRERA-PKL-REA-730-2021</strong>, dated 24.12.2021, HRERA Panchkula), for DLF Alameda, Sector 73, Gurugram. It is not the official website of DLF Limited. Project HRERA reference numbers: <strong>RC/REP/HARERA/GGM/491/223/2021/59</strong> (dated 21.09.2021) and <strong>GGM/632/364/2022/107</strong> (haryanarera.gov.in).
          </p>
          <p style={{ fontSize: '14px', color: 'var(--ink-soft)' }}>
            <strong>Confidentiality:</strong> We collect only the contact details you submit so our advisory desk can share the requested cost sheet and arrange a site visit. Your number is never sold to unrelated third parties.
          </p>
          <p style={{ fontSize: '14px', color: 'var(--ink-soft)' }}>
            <strong>Representative Visuals:</strong> Architectural visuals on this page are representative depictions for illustration. Buyers are advised to visit Sector 73 and verify title deeds before booking.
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
