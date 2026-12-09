const GA_ID = import.meta.env.VITE_GA_MEASUREMENT_ID?.trim() || '';

export const isGA4Configured = Boolean(GA_ID && /^G-[A-Z0-9]+$/i.test(GA_ID));
export const gaMeasurementId = GA_ID;

let initialized = false;

export function initGA4() {
  if (!isGA4Configured || initialized || typeof window === 'undefined') return;
  initialized = true;

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`;
  document.head.appendChild(script);

  window.dataLayer = window.dataLayer || [];
  function gtag() {
    window.dataLayer.push(arguments);
  }
  window.gtag = gtag;
  gtag('js', new Date());
  gtag('config', GA_ID, { send_page_view: false });
}

export function trackPageView(path, title) {
  if (!isGA4Configured || typeof window === 'undefined' || typeof window.gtag !== 'function') {
    return;
  }
  window.gtag('event', 'page_view', {
    page_path: path,
    page_title: title,
  });
}
