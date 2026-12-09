import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useSettings } from '../../hooks/useSettings';

export default function SEO({ title, description, image, type = 'website' }) {
  const { settings } = useSettings();
  const location = useLocation();
  const businessName = settings?.business_name || 'Verdant Horizons Travel';
  const fullTitle = title ? `${title} | ${businessName}` : `${businessName} | Bespoke Tour Packages`;
  const metaDesc =
    description ||
    settings?.hero_subtitle ||
    'Curated domestic and international tour packages, handpicked destinations, and personalized trip planning.';
  const ogImage = image || settings?.hero_image_url || '';
  const noIndex =
    location.pathname.startsWith('/admin') ||
    location.pathname.startsWith('/customer/');

  useEffect(() => {
    document.title = fullTitle;

    const setMeta = (selector, attr, key, value) => {
      let el = document.head.querySelector(selector);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', value);
    };

    const configuredSiteUrl = import.meta.env.VITE_SITE_URL?.trim();
    const canonicalBase = configuredSiteUrl || window.location.origin;
    const canonicalUrl = new URL(location.pathname, canonicalBase).toString();
    const imageUrl = ogImage ? new URL(ogImage, canonicalBase).toString() : '';

    setMeta('meta[name="description"]', 'name', 'description', metaDesc);
    setMeta('meta[property="og:title"]', 'property', 'og:title', fullTitle);
    setMeta('meta[property="og:description"]', 'property', 'og:description', metaDesc);
    setMeta('meta[property="og:type"]', 'property', 'og:type', type);
    setMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    setMeta('meta[property="og:image"]', 'property', 'og:image', imageUrl);
    setMeta('meta[name="twitter:card"]', 'name', 'twitter:card', imageUrl ? 'summary_large_image' : 'summary');
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', fullTitle);
    setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', metaDesc);
    setMeta('meta[name="twitter:image"]', 'name', 'twitter:image', imageUrl);
    setMeta('meta[name="robots"]', 'name', 'robots', noIndex ? 'noindex,nofollow' : 'index,follow');

    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalUrl);
  }, [fullTitle, location.pathname, metaDesc, noIndex, ogImage, type]);

  return null;
}
