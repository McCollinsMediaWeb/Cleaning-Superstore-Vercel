/* Header, tab bar and footer links. Prepared by McCollins Media. */
export const mainNav = [
  { label: 'Categories', href: '/categories' },
  { label: 'Buy again', href: '/orders' },
  { label: 'Shop by carton', href: '/collections/shop-by-carton' },
  { label: 'Deals', href: '/collections/deals' },
];

export const tabNav = [
  { label: 'Home', href: '/', icon: 'home' },
  { label: 'Shop', href: '/categories', icon: 'grid' },
  { label: 'Buy again', href: '/orders', icon: 'repeat' },
  { label: 'Cart', href: '/cart', icon: 'cart', badge: true },
  { label: 'Account', href: '/account', icon: 'user' },
];

export const footerNav = [
  { label: 'Contact', href: '/pages/contact' },
  { label: 'Delivery', href: '/pages/delivery' },
  { label: 'Returns', href: '/pages/returns' },
  { label: 'FAQs', href: '/pages/faqs' },
  { label: 'Stores', href: '/pages/stores' },
  { label: 'Trade accounts', href: '/business' },
];

export const problems = [
  { label: 'Blocked drain', sub: 'Gels and unblockers', img: '/img/cce10edab89b.jpg', href: '/collections/cleaning' },
  { label: 'Oven and grill grease', sub: 'Degreasers', img: '/img/8bb3dee77b02.jpg', href: '/collections/kitchen' },
  { label: 'Streaky glass', sub: 'Glass cleaners', img: '/img/de9e7fd5c860.jpg', href: '/collections/cleaning' },
  { label: 'Everyday floors', sub: 'Floor cleaners', img: '/img/c31fa6dd82c0.jpg', href: '/collections/cleaning' },
  { label: 'Tile and grout', sub: 'Acidic cleaners', img: '/img/51ddd26012a4.jpg', href: '/collections/cleaning' },
  { label: 'Laundry stains', sub: 'Stain removers', img: '/img/da8c9a56b665.jpg', href: '/collections/laundry' },
  { label: 'Cockroaches and ants', sub: 'Baits and traps', img: '/img/4d12060208c2.jpg', href: '/collections/cleaning' },
  { label: 'Bad odours', sub: 'Air fresheners', img: '/img/76e380b6a957.png', href: '/collections/washroom' },
];

export const staticPages = {
  contact: {
    title: 'Contact us',
    sub: 'We answer fastest on WhatsApp.',
    blocks: [
      ['WhatsApp', 'Orders, returns and quotes. Replies within working hours.'],
      ['Stores', 'Ajman and Abu Dhabi. Collect or visit during opening hours.'],
      ['Business accounts', 'Offices, villas, clinics and facilities — ask for a quote.'],
    ],
  },
  delivery: {
    title: 'Delivery',
    sub: 'Delivering across the UAE.',
    blocks: [
      ['Free delivery', 'On orders over AED 300. Below that a standard charge applies at checkout.'],
      ['Timing', 'Next-day across most of the UAE. Remote areas may take an extra day.'],
      ['Collection', 'Collect from the Ajman or Abu Dhabi store at no charge.'],
    ],
  },
  returns: {
    title: 'Returns',
    sub: 'Something not right? Tell us and we will sort it.',
    blocks: [
      ['Window', 'Unopened goods can be returned in their original packaging.'],
      ['Damaged on arrival', 'Send a photo on WhatsApp and we replace it.'],
      ['Refunds', 'Back to the original payment method once the return is received.'],
    ],
  },
  faqs: {
    title: 'FAQs',
    sub: 'The questions we get most.',
    blocks: [
      ['Do you deliver to my area?', 'We deliver across all seven emirates.'],
      ['Can I order by the carton?', 'Yes. Carton pricing is shown on every product that has it.'],
      ['Do you invoice businesses?', 'Yes, with a trade account. VAT invoices in your company name.'],
      ['Is VAT included?', 'Every price shown includes VAT.'],
    ],
  },
  stores: {
    title: 'Our stores',
    sub: 'Ajman and Abu Dhabi.',
    blocks: [
      ['Ajman', 'Walk in, collect an online order, or ask about trade pricing.'],
      ['Abu Dhabi', 'The full range in stock, including the 25 litre drums.'],
    ],
  },
};
