# Cleaning Superstore — storefront

Next.js 15 (App Router) + React 19, written in **JavaScript**. No Shopify, no
TypeScript, no CSS framework. Deploys to Vercel as-is.

Prepared by McCollins Media.

---

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
```

Production:

```bash
npm run build
npm start
```

## Deploy to Vercel

1. Push this folder to a Git repo, or drag it into Vercel's **New Project**.
2. Framework preset: **Next.js** — Vercel detects it; leave build and output
   settings untouched.
3. Add the variables from `.env.example` if you want them. Nothing here is
   required for the site to build and run.
4. Deploy.

The build produces 537 pre-rendered pages (every product and collection), so
first paint is static HTML on every route.

---

## What is already done

- Every page from the approved concept, mobile and desktop
- Cart that survives a refresh, free-delivery meter, quantity steppers
- Collection filtering and sorting, search, product gallery
- Trade/quote page wired to WhatsApp
- SEO: per-page titles and descriptions, Product JSON-LD, sitemap, robots
- Arabic route stub with the layout already running right-to-left
- 503 real products with live prices and photography, as static JSON

## What a developer still plugs in

| Area | Where | Note |
|---|---|---|
| Catalogue | `src/lib/data.js` | Swap the JSON reads for `fetch()`. Shapes are documented in the file. Nothing else changes. |
| Cart / checkout | `src/app/checkout/page.js` | The cart payload is ready from `useCart()`. Hand it to your payment provider. |
| Auth | `src/app/account/page.js` | Layout is built; connect your provider. |
| Order history | `src/app/orders/page.js` | Shows best sellers until a customer is signed in. |
| Arabic copy | `src/app/ar/page.js` | Layout supports RTL; translations are a content job. |

---

## Where things live

```
src/
  app/            one folder per route
  components/     the UI pieces, all reusable
  context/        cart state
  lib/
    data.js       ← the seam your backend plugs into
    site.js       ← phone number, delivery threshold, stores, cities
    format.js     money and per-unit maths
  data/
    banners.js    ← homepage banners and artwork  (see below)
    nav.js        menus, problem tiles, static page copy
    products.json  503 products
    collections.json
public/
  banners/        banner artwork + its own README
  img/            product cut-outs used by the category and problem tiles
```

## Changing the banners

`src/data/banners.js` is the only file to touch. It controls the wording, the
link, the order, and the background artwork for every homepage banner.

Artwork sizes, the safe area and how to switch a banner from the gradient
fallback to a real image are all in **`public/banners/README.md`**.

Short version: drop a file into `public/banners/`, set `image` to its path,
set `textOn` to `'ink'` or `'white'`. Leave `image: null` and that banner keeps
the original gradient-with-product-cut-outs treatment.

## Product photography

Product images are still served from the previous storefront's CDN. There is
one place to change when they move:

- `next.config.mjs` → `images.remotePatterns`
- the `images` array on each product in `src/data/products.json`

## Notes

- Prices in `products.json` were taken from the live catalogue. Refresh them
  when you connect the real backend — they are a snapshot, not a source of truth.
- The font stack is the concept's system stack (San Francisco on Apple devices).
  To move to Montserrat, add `next/font/google` in `src/app/layout.js` and set
  `--font` in `globals.css`.
