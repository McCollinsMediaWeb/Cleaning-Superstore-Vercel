/* =============================================================================
   BANNERS — the one file to edit when artwork or offers change.
   Prepared by McCollins Media.

   Everything the homepage banners show comes from here. No component needs
   touching to swap a banner, change the wording, reorder the rail, or put a
   designed background behind the type.

   ---------------------------------------------------------------------------
   HOW TO PUT ARTWORK IN A BANNER
   ---------------------------------------------------------------------------
   1. Export the artwork and drop the file into  /public/banners/
   2. Set `image` (and optionally `imageDesktop`) to that path.
   3. Set `textOn` so the words stay readable on it:
         'ink'   — dark text, for light artwork
         'white' — white text, for dark artwork
   4. Leave `image: null` and the banner falls back to the original gradient
      with product cut-outs, exactly as the approved concept. Nothing breaks
      while a banner is still being designed — the slot shows a marked
      placeholder in its place.

   ---------------------------------------------------------------------------
   ARTWORK SIZES  (these are the sizes to brief the designer)
   ---------------------------------------------------------------------------
   `image`         mobile and tablet, portrait rail card
                   1080 × 1560 px   (9:13, the card's exact ratio)

   `imageDesktop`  optional. Desktop shows three cards side by side, so the
                   same portrait crop works. Supply this only if you want a
                   different crop above 1000px.
                   1080 × 1560 px

   `heroImage`     the single full-width hero (hero variant 'B')
                   mobile  1080 × 1440 px  ·  desktop 2400 × 1200 px

   SAFE AREA — keep the bottom 45% of the artwork clear of detail. The kicker,
   headline, body copy and button sit there. The top-left corner holds the
   kicker pill, so keep that clear too. A product shot reads best sitting in
   the upper two thirds, slightly right of centre.

   `focal`   CSS object-position. Use it to nudge the crop instead of
             re-exporting: '50% 30%' pulls the image up, '70% 50%' pulls right.
   `overlay` 0 to 1. Strength of the readability wash behind the text.
             0 removes it. Start at 0.35 for photography, 0 for flat artwork.
   ============================================================================= */

export const homeBanners = [
  {
    id: 'weekend-offer',
    theme: 'yel', // yel | dark | soft | white — the fallback gradient
    kicker: 'Great Weekend Offer',
    title: 'Up to 58% off',
    body: 'Laundry, disinfectants and personal care. This weekend only.',
    cta: 'Shop the offer',
    href: '/collections/deals',

    image: null, // → '/banners/weekend-offer.jpg'
    imageDesktop: null,
    focal: '50% 35%',
    overlay: 0.3,
    textOn: 'ink',

    // Fallback artwork: product cut-outs, as in the approved concept.
    products: ['/img/6ff4bc682710.jpg', '/img/88d410aacd75.png'],
  },
  {
    id: 'shop-by-carton',
    theme: 'dark',
    kicker: 'Shop by carton',
    title: 'Buy the carton, pay less',
    body: 'A lower price per bottle on the Cleany Genie range.',
    cta: 'Shop cartons',
    href: '/collections/shop-by-carton',

    image: null, // → '/banners/shop-by-carton.jpg'
    imageDesktop: null,
    focal: '50% 40%',
    overlay: 0.4,
    textOn: 'white',

    products: ['/img/d354e7b89943.jpg'],
    productCard: true, // renders the cut-out on a white card, as in the concept
  },
  {
    id: 'cleany-genie',
    theme: 'soft',
    kicker: 'Cleany Genie',
    title: 'Professional strength, 5 L',
    body: 'The range cleaners and offices reorder every month.',
    cta: 'Explore the range',
    href: '/collections/cleany-genie',

    image: null, // → '/banners/cleany-genie.jpg'
    imageDesktop: null,
    focal: '50% 38%',
    overlay: 0.28,
    textOn: 'ink',

    products: ['/img/5bd44921e7e7.jpg', '/img/08e7cd6c1f3f.jpg', '/img/51520ce088df.png'],
  },
  {
    id: 'trade-accounts',
    theme: 'white',
    kicker: 'For business',
    title: 'One supplier for the whole site',
    body: 'Chemicals, laundry, washroom paper, liners and disposables, on account.',
    cta: 'Open a trade account',
    href: '/business',

    image: null, // → '/banners/trade-accounts.jpg'
    imageDesktop: null,
    focal: '50% 40%',
    overlay: 0.3,
    textOn: 'ink',

    products: ['/img/c097ffc1bd6b.jpg', '/img/4a68615a6a23.jpg', '/img/74cf3914eaf1.png'],
  },
];

/* The single full-width hero, used when HERO_VARIANT below is 'B'. */
export const homeHero = {
  id: 'monthly-reset',
  eyebrow: 'The Reset',
  title: 'Your home, restocked.',
  body: 'Drums, rolls and cleaners for the month ahead. Free delivery over AED 300.',
  cta: 'Shop the restock',
  href: '/collections/best-sellers',

  heroImage: null, // → '/banners/hero-reset.jpg'        (1080 × 1440)
  heroImageDesktop: null, // → '/banners/hero-reset-wide.jpg'   (2400 × 1200)
  focal: '50% 40%',
  overlay: 0.3,
  textOn: 'ink',

  products: ['/img/fe137cc9038b.png', '/img/dbea4026fe32.png', '/img/7d02172b17f4.jpg'],
};

/* 'A' = the four-card portrait rail (the approved default).
   'B' = one full-width hero. Switch here, nothing else to change.      */
export const HERO_VARIANT = 'A';

/* Category strip artwork. Same idea: drop a file in /public/banners and
   name it here, or leave null to use the product cut-out. 480 × 480 px. */
export const categoryArt = {
  cleaning: '/img/08e7cd6c1f3f.jpg',
  laundry: '/img/6ff4bc682710.jpg',
  kitchen: '/img/9e1f4bf13b71.jpg',
  washroom: '/img/8b83500693a8.jpg',
  paper: '/img/9329339ddbb3.jpg',
  'bin-bags': '/img/4f40b4a16607.png',
  'shop-by-carton': '/img/d354e7b89943.jpg',
  deals: '/img/88d410aacd75.png',
  'personal-care': '/img/02542f473787.jpg',
  disposables: '/img/74cf3914eaf1.png',
  'baby-and-kids': '/img/4f92d75686cf.jpg',
  'cleaning-essentials': '/img/ddee07b367a3.webp',
  'cleany-genie': '/img/5bd44921e7e7.jpg',
  'best-sellers': '/img/d354e7b89943.jpg',
};
