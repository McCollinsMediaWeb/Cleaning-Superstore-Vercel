# Shopify connection — what's done, what's yours

Cleaning Superstore storefront · Next.js on Vercel, Shopify as the backend.
Prepared by McCollins Media.

The front end is finished and deployable today. It runs on bundled product JSON
with no backend, so nothing is blocked while credentials are arranged.

**The switch to live Shopify is two environment variables.** No code change.

---

## Already written and in the repo

| What | Where | State |
|---|---|---|
| Storefront API client | `src/lib/shopify.js` | Done. Reads env vars, throws a readable error if misconfigured. |
| GraphQL documents | `src/lib/shopify-queries.js` | Done. Products, collections, search, cart. |
| Data layer with automatic fallback | `src/lib/data.js` | Done. Credentials present → Shopify. Absent → bundled JSON. |
| Shape adapters | `src/lib/shopify.js` → `toProduct`, `toCollection` | Done. Shopify's response is mapped to the shapes the UI already expects, so no page or component changes. |
| Cart → Shopify checkout | `src/app/api/checkout/route.js` + `src/components/CheckoutButton.js` | Done. Creates the cart server-side, returns `checkoutUrl`, full-page redirect. |
| Variant IDs in the cart | all add-to-cart components | Done. Every cart line carries `variantId`. |
| Customer Account OAuth (PKCE) | `src/lib/customer-account.js` + `src/app/api/auth/{login,callback,logout}/route.js` | Done. Passwordless OAuth 2.0 + PKCE with `httpOnly` session cookies and endpoint discovery. |
| Account & buy-again wiring | `src/app/account/page.js`, `src/app/orders/page.js`, `src/components/ReorderButton.js` | Done. Shows profile, `customer { orders }` history, one-tap reorder, and falls back until env vars exist. |
| Webhook revalidation | `src/app/api/revalidate/route.js` | Done. Refuses all requests until `REVALIDATE_SECRET` is set. |
| Env template | `.env.example` | Done, with where to find each value. |

All of this builds clean and was tested in fallback mode: 539 pages, no console
errors, no layout breaks at 414px or 1440px, and both API routes return correct
refusals without credentials.

---

## Step 1 — turn on live products (15 minutes)

1. Shopify admin → **Settings → Apps and sales channels → Shopify App Store** →
   install **Headless** (Shopify's own channel, free).
2. Sidebar → **Headless** → **Add storefront**.
3. On that storefront's page, **Storefront API** card → copy the **public access token**.
   *Not* the private one — the public token is what belongs in a browser-facing app.
4. In Vercel → Project → Settings → Environment Variables, add:
   ```
   SHOPIFY_STORE_DOMAIN     = cleany-genie.myshopify.com
   SHOPIFY_STOREFRONT_TOKEN = <public access token>
   ```
5. Redeploy.

**How to confirm it worked:** the Vercel build log prints `[data] source: shopify`.
If it prints `static-json`, one of the two variables is missing or misspelled.

### Watch for
- **Collection handles.** `src/data/collections.json` holds the design's handles
  (`cleaning`, `laundry`, `bin-bags`…). If Shopify's real handles differ, either
  rename the collections in Shopify or update that file. The titles, tints and
  ordering in that file are kept and layered over Shopify's data, so the design
  survives either way.
- **Prices in the bundled JSON are a snapshot** taken 12 Nov 2026. Once Shopify
  is live they are no longer used, but until then they will drift.

---

## Step 2 — checkout (already built, needs verifying)

Nothing to write. With step 1 done, the cart button posts to `/api/checkout`,
Shopify returns a `checkoutUrl`, and the shopper is redirected to it.

What you need to verify:
- A test order completes end to end.
- `CS10` applies. The promo field already passes the code through to
  `cartCreate`. Confirm AED 10 off, minimum AED 300, behaves as expected.
- Free delivery over AED 300. **The front end shows a delivery meter, but the
  real rule lives in Shopify's shipping settings.** Make sure the two agree or
  customers will see one number and be charged another.

### Design decision you may want to revisit
The browser holds the cart; the Shopify cart is created at the moment of
checkout. This is deliberate — it keeps the cart instant and keeps the token
off the client. The trade-off is that stock and discounts are validated at
checkout rather than while browsing. If the client wants live stock and
discount validation inside the cart view, move to a persistent Shopify cart
(`cartCreate` on first add, `cartLinesAdd`/`cartLinesUpdate` after, cart ID in
a cookie). The mutations for that are already written in `shopify-queries.js`.

---

## Step 3 — customer accounts, order history, buy again

The OAuth 2.0 PKCE routes (`/api/auth/login`, `/api/auth/callback`, `/api/auth/logout`), `customer { orders }` query, and `/account` + `/orders` wiring are built. Only the Shopify Headless configuration and Vercel variables remain:

1. Same Headless storefront page → **Customer Account API settings**.
2. Copy the **client ID**. Note the **Authorization**, **Token** and **Logout**
   endpoints shown there.
3. Under **Application setup**, set:
   - **Callback URL** → `https://<vercel-domain>/api/auth/callback`
   - **Logout URL** → `https://<vercel-domain>/`
   - **Javascript origins** → `https://<vercel-domain>`
   Must be https. `localhost` is rejected — use a tunnel for local work.
4. Add to Vercel:
   ```
   NEXT_PUBLIC_CUSTOMER_ACCOUNT_CLIENT_ID = <client ID>
   NEXT_PUBLIC_CUSTOMER_ACCOUNT_SHOP_ID   = <shop ID>
   ```
5. Redeploy and test sign-in on `/account` and order history + "Buy again" on `/orders`.

**Already true on this store:** new customer accounts are enabled and
`account.cleaningsuperstore.com` is connected. Steps that would normally come
first are done.

**Note:** Shopify removed password login in API version 2025-04. Sign-in is now
passwordless — the shopper goes to a Shopify page, gets a code by SMS or email,
and returns. Worth showing the client before launch, because the sign-in moment
visibly happens on a Shopify URL.

---

## Step 4 — keep prices fresh

1. Invent a long random string. Add it to Vercel as `REVALIDATE_SECRET`.
2. Shopify admin → **Settings → Notifications → Webhooks** → create three:
   - Product update
   - Product delete
   - Collection update

   URL for each: `https://<vercel-domain>/api/revalidate?secret=<the secret>`
   Format: JSON

Without this, a price changed in Shopify will not appear on the site until the
next deploy. The endpoint is written and refuses everything until the secret exists.

---

## Step 5 — the things that are not code, and need a decision

These are the ones that can turn this into a bigger job. Raise them before launch.

**Shopify apps stop working.** Apps install into a Shopify *theme*. There is no
theme here, so none of them render. Confirmed on this store from the preview QC:
- **PushOwl** (web push) — its service worker is loaded by the theme
- **Engati** (chat widget)
- any review, wallet or loyalty widget

Each needs replacing with a direct integration, or dropping. **PushOwl is the
urgent one: web push carries 27 of the 85 B2C sends in the CRM schedule to
15 January.** If it goes dark at cutover those sends have nowhere to go.

**Analytics and pixels.** Meta pixel, GA4 and TikTok currently fire through
Shopify's own tracking on the theme. On a Vercel front end they have to be
re-fitted — and conversions happen on Shopify's checkout domain, so the purchase
event needs handling separately from the browsing events. Plan for attribution
to look wrong for a few days after cutover and tell Kiran before, not after.

**Checkout is on a Shopify address.** Shopify blocks checkout in an iframe; a
redirect is the only supported flow. Customers browse on cleaningsuperstore.com
and pay on a Shopify URL. Normal for headless, but the client should see it first.

**SEO at cutover.** URL patterns here are `/products/<handle>` and
`/collections/<handle>` — the same as Shopify's. That is deliberate and means
no redirects for product and collection pages. Check any other live URLs
(blog, policy pages, `/pages/*`) and add redirects for anything that changes.

**Arabic.** `/ar` currently renders right-to-left with placeholder copy. The
translations are a content job, not a dev one. Dashmeet.

---

## Order to work in

1. Products live (step 1) — fastest win, proves the connection
2. Checkout verified (step 2) — the money path
3. Webhooks (step 4) — stops prices going stale
4. Accounts (step 3) — needs the cart working first, since "buy again" adds to it
5. Apps, pixels and redirects (step 5) — must be settled before cutover, not after

## What to send back for the record

- The Vercel preview URL once step 1 is done
- Confirmation that a test order completed and CS10 applied
- A list of which Shopify apps are being kept, replaced or dropped
