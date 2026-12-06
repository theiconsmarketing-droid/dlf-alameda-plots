export const ADS_MATCH_STORAGE_KEY = 'alamedaAdsPhoneHash';

type MeasurementEvent =
  | { event: 'click_phone'; contact_placement: 'mobile_sticky' }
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

// This runs before the GTM bootstrap so the Ads destination sees the consent
// choice and match data before it processes the receipt's automatic page view.
export const measurementBootstrap = `
(function (w) {
  var layer = w.dataLayer = w.dataLayer || [];
  function gtag() { layer.push(arguments); }
  gtag('consent', 'default', { ad_user_data: 'denied' });
  if (w.location.pathname !== '/thank-you') return;

  try {
    var key = '${ADS_MATCH_STORAGE_KEY}';
    var hash = w.sessionStorage.getItem(key);
    w.sessionStorage.removeItem(key);
    if (typeof hash === 'string' && /^[a-f0-9]{64}$/.test(hash)) {
      w.alamedaAdsUserData = { sha256_phone_number: hash };
      gtag('consent', 'update', { ad_user_data: 'granted' });
    }
  } catch {}
})(window);
`;

export const receiptEvent = `
if (window.location.pathname === '/thank-you') {
  window.dataLayer.push({ event: 'generate_lead' });
}
`;
