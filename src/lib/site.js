/* Single source of truth for the things that change. Prepared by McCollins Media. */
export const site = {
  name: 'Cleaning Superstore',
  tagline: 'Factory direct · Delivering across the UAE',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'https://cleaningsuperstore.com',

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
