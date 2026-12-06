type MeasurementEvent =
  | {
      event: 'click_phone';
      contact_placement: 'header_nav' | 'mobile_drawer' | 'mobile_sticky' | 'inquire' | 'footer';
    }
  | {
      event: 'click_whatsapp';
      contact_placement: 'desktop_floating' | 'mobile_sticky' | 'receipt';
    };

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

export function trackContact(event: MeasurementEvent) {
  (window.dataLayer ??= []).push(event);
}

export type EnquiryOffer = 'cost_sheet' | 'site_visit' | 'price_enquiry';

// Queue a Google tag command so the published GA4 destination receives this
// interaction without also routing it to the Google Ads conversion destination.
export function trackModalOpen(offer: EnquiryOffer) {
  function gtag(...command: [string, string, Record<string, string>]) {
    void command;
    (window.dataLayer ??= []).push(arguments);
  }
  gtag('event', 'cta_modal_open', { send_to: 'G-W7HQ7193GS', enquiry_offer: offer });
}

export const measurementBootstrap = '';

export const receiptEvent = `
if (window.location.pathname === '/thank-you') {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event: 'generate_lead' });
}
`;
