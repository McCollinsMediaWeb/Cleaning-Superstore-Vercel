/* =============================================================================
   SHOPIFY STOREFRONT API CLIENT
   Prepared by McCollins Media.

   This file is already written and ready. It does nothing until two environment
   variables exist:

     SHOPIFY_STORE_DOMAIN          cleany-genie.myshopify.com
     SHOPIFY_STOREFRONT_TOKEN      the PUBLIC access token from the Headless channel

   Until then `isConfigured` is false and the app falls back to the bundled
   JSON, so the site builds and runs with no Shopify connection at all.
   Add the two variables in Vercel and everything switches to live data —
   no code change.
   ============================================================================= */

export const SHOPIFY_API_VERSION = '2025-07';

const domain = (process.env.SHOPIFY_STORE_DOMAIN || '')
  .trim()
  .replace(/^https?:\/\//i, '')
  .replace(/\/+$/, '');
const token = (process.env.SHOPIFY_STOREFRONT_TOKEN || '').trim();

export const isConfigured = Boolean(domain && token);

export const endpoint = domain
  ? `https://${domain}/api/${SHOPIFY_API_VERSION}/graphql.json`
  : '';

/**
 * One GraphQL request against the Storefront API.
 * @param {string} query     GraphQL document
 * @param {object} variables
 * @param {object} opts      { revalidate } seconds for Next's data cache
 */
export async function storefront(query, variables = {}, opts = {}) {
  if (!isConfigured) {
    throw new Error(
      'Shopify is not configured. Set SHOPIFY_STORE_DOMAIN and SHOPIFY_STOREFRONT_TOKEN.'
    );
  }

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Shopify-Storefront-Access-Token': token,
    },
    body: JSON.stringify({ query, variables }),
    next: { revalidate: opts.revalidate ?? 300 },
  });

  if (!res.ok) {
    throw new Error(`Shopify responded ${res.status} ${res.statusText}`);
  }

  const json = await res.json();

  if (json.errors?.length) {
    // Surface the real message — a silent empty page is much harder to debug.
    throw new Error(`Shopify GraphQL: ${json.errors.map((e) => e.message).join(' | ')}`);
  }

  return json.data;
}

/* ---------------------------------------------------------------------------
   Shape adapters.
   The UI expects the shapes documented in src/lib/data.js. These turn Shopify's
   response into exactly those shapes, so no page or component has to change.
   --------------------------------------------------------------------------- */

export function toProduct(node) {
  if (!node) return null;
  const variant = node.variants?.nodes?.[0] || null;
  const price = Number(variant?.price?.amount ?? node.priceRange?.minVariantPrice?.amount ?? 0);
  const compareRaw = variant?.compareAtPrice?.amount;
  const compareAt = compareRaw && Number(compareRaw) > price ? Number(compareRaw) : null;

  return {
    id: node.id || '',
    handle: node.handle,
    title: (node.title || '').replace(/\s+/g, ' ').trim(),
    brand: node.vendor || '',
    type: node.productType || '',
    price,
    compareAt,
    images: (node.images?.nodes || []).map((i) => i.url),
    description: (node.description || '').slice(0, 600),
    tags: node.tags || [],
    sku: variant?.sku || '',
    available: Boolean(node.availableForSale),
    variantId: variant?.id || '',   // gid://shopify/ProductVariant/123 — what the cart needs
  };
}

export function toCollection(node) {
  if (!node) return null;
  return {
    id: node.id || '',
    handle: node.handle,
    title: node.title,
    subtitle: (node.description || '').slice(0, 120),
    tint: '#F5F5F7',
    products: (node.products?.nodes || []).map(toProduct).filter(Boolean),
    productHandles: (node.products?.nodes || []).map((n) => n.handle),
  };
}
