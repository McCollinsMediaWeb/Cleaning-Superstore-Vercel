/* Single source of truth for the things that change. Prepared by McCollins Media. */
function normalizeSiteUrl(raw) {
  const cleaned = String(raw || '').trim().replace(/^["']|["']$/g, '').replace(/\/+$/, '');
  if (!cleaned) return 'https://cleaningsuperstore.com';
  const withProto = /^https?:\/\//i.test(cleaned) ? cleaned : `https://${cleaned}`;
  try {
    return new URL(withProto).origin;
  } catch {
    return 'https://cleaningsuperstore.com';
  }
}

function isSiteIndexable(url) {
  const flag = (process.env.NEXT_PUBLIC_NOINDEX || '').trim().toLowerCase();
  if (flag === 'true' || flag === '1') return false;
  if (flag === 'false' || flag === '0') return true;
  try {
    const host = new URL(url).hostname.toLowerCase();
    return host === 'cleaningsuperstore.com' || host === 'www.cleaningsuperstore.com';
  } catch {
    return false;
  }
}

const resolvedUrl = normalizeSiteUrl(
  process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.VERCEL_PROJECT_PRODUCTION_URL ||
    process.env.VERCEL_URL
);

export const site = {
  name: 'Cleaning Superstore',
  tagline: 'Factory direct · Delivering across the UAE',
  url: resolvedUrl,
  indexable: isSiteIndexable(resolvedUrl),

  freeDeliveryThreshold: 300,      // AED
  currency: 'AED',
  vatIncluded: true,
  productCount: '3,000+',

  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP || '9715XXXXXXXX',

  stores: [
    { name: 'Ajman store', map: 'https://maps.app.goo.gl/b9oqoxHzAbCPqE6U7' },
    { name: 'Abu Dhabi store', map: 'https://maps.app.goo.gl/p2S6gBXwicr3Urii9' },
  ],

  cities: ['Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman', 'Al Ain', 'Ras Al Khaimah', 'Fujairah', 'Umm Al Quwain'],
  defaultCity: 'Dubai',
};

export const wa = (text = '') =>
  `https://wa.me/${site.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
