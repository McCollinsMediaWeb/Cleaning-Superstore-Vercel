/* =============================================================================
   DATA ACCESS
   Prepared by McCollins Media.

   Every page and component asks this file for data. Nothing else touches a
   product directly. That means there is exactly one place to connect Shopify,
   and it is already wired:

     · Shopify credentials present  →  live Storefront API
     · no credentials              →  the bundled JSON in src/data

   So the site runs today with no backend, and switches to live Shopify the
   moment these two variables appear in Vercel:

     SHOPIFY_STORE_DOMAIN       cleany-genie.myshopify.com
     SHOPIFY_STOREFRONT_TOKEN   public access token, Headless channel

   The shapes below are what the UI expects, in both modes.

   Product     { handle, title, brand, type, price, compareAt, images[],
                 description, tags[], sku, available, variantId }
   Collection  { handle, title, subtitle, tint, products[], productHandles[] }
   ============================================================================= */
import productsJson from '@/data/products.json';
import collectionsJson from '@/data/collections.json';
import { isConfigured, storefront, toProduct, toCollection } from '@/lib/shopify';
import {
  QUERY_PRODUCT, QUERY_PRODUCTS, QUERY_PRODUCTS_BY_IDS, QUERY_COLLECTION, QUERY_COLLECTIONS, QUERY_SEARCH,
} from '@/lib/shopify-queries';

const BY_HANDLE = new Map(productsJson.map((p) => [p.handle, p]));
const BY_VARIANT = new Map(
  productsJson
    .filter((p) => p.variantId)
    .map((p) => [String(p.variantId).replace(/^gid:\/\/shopify\/ProductVariant\//, ''), p])
);
const BY_SKU = new Map(productsJson.filter((p) => p.sku).map((p) => [p.sku.toLowerCase(), p]));

/**
 * Maps the storefront design's clean collection handles to the live Shopify
 * handles on cleany-genie.myshopify.com without touching live Shopify URLs.
 */
const SHOPIFY_COLLECTION_ALIASES = {
  cleaning: 'cleaning-chemicals',
  laundry: 'laundry-care',
  kitchen: 'kitchen-care',
  washroom: 'washroom-care',
  'personal-care': 'personal-hygiene',
  paper: 'paper-products',
  'bin-bags': 'garbage-bags',
  'baby-and-kids': 'baby-care',
  'cleaning-essentials': 'cleaning-accessories',
  'shop-by-carton': 'shop-by-carton-1',
  deals: 'combo-offers',
  'best-sellers': 'bestsellers',
};

const DESIGN_BY_SHOPIFY_HANDLE = new Map(
  Object.entries(SHOPIFY_COLLECTION_ALIASES).map(([design, shopify]) => [shopify, design])
);

export function resolveDesignCollectionHandle(shopifyHandle) {
  return DESIGN_BY_SHOPIFY_HANDLE.get(shopifyHandle) || shopifyHandle;
}

/** Which mode the site is running in. Shown in the Vercel build log. */
export const dataSource = isConfigured ? 'shopify' : 'static-json';
if (typeof window === 'undefined') {
  console.log(`[data] source: ${dataSource}`);
}

/* ---------------------------------------------------------------- products */

export async function getAllProducts() {
  if (!isConfigured) return productsJson;
  const out = [];
  let after = null;
  // Storefront API pages at 250. Three pages is plenty for build-time params.
  for (let i = 0; i < 3; i += 1) {
    const d = await storefront(QUERY_PRODUCTS, { first: 250, after, query: null });
    out.push(...(d.products?.nodes || []).map(toProduct).filter(Boolean));
    if (!d.products?.pageInfo?.hasNextPage) break;
    after = d.products.pageInfo.endCursor;
  }
  return out;
}

export async function getProduct(handle) {
  if (!isConfigured) return BY_HANDLE.get(handle) || null;
  const d = await storefront(QUERY_PRODUCT, { handle });
  return toProduct(d.product);
}

export async function getProducts(handles = []) {
  if (!isConfigured) return handles.map((h) => BY_HANDLE.get(h)).filter(Boolean);
  const all = await Promise.all(handles.map((h) => getProduct(h)));
  return all.filter(Boolean);
}

export async function getProductsByIds(ids = []) {
  const unique = [...new Set(ids.filter((id) => typeof id === 'string' && id.startsWith('gid://')))];
  const byId = new Map();
  if (!isConfigured || unique.length === 0) return byId;

  for (let i = 0; i < unique.length; i += 50) {
    const batch = unique.slice(i, i + 50);
    const d = await storefront(QUERY_PRODUCTS_BY_IDS, { ids: batch });
    for (const node of d?.nodes || []) {
      const p = toProduct(node);
      if (p?.id) byId.set(p.id, p);
    }
  }
  return byId;
}

/**
 * Deduplicate line items from Customer Account API orders and enrich them with
 * Storefront product handles/pricing so they slot directly into MiniCard.
 */
export async function resolveOrderLineItems(orders = []) {
  const seen = new Map();
  const productIds = [];

  for (const order of orders) {
    for (const li of order.lineItems?.nodes || []) {
      const key = li.variantId || li.productId || li.sku || li.title;
      if (!key) continue;
      if (li.productId) productIds.push(li.productId);
      const prev = seen.get(key);
      if (prev) {
        prev.timesOrdered += 1;
      } else {
        seen.set(key, {
          key,
          lineItem: li,
          timesOrdered: 1,
          lastOrderName: order.name,
          lastOrderDate: order.processedAt,
        });
      }
    }
  }

  const storefrontMap = await getProductsByIds(productIds).catch(() => new Map());

  return [...seen.values()].map(({ lineItem: li, timesOrdered }) => {
    const variantNum = String(li.variantId || '').replace(/^gid:\/\/shopify\/ProductVariant\//, '');
    const matched =
      (li.productId && storefrontMap.get(li.productId)) ||
      (variantNum && BY_VARIANT.get(variantNum)) ||
      (li.sku && BY_SKU.get(li.sku.toLowerCase())) ||
      null;

    const meta = timesOrdered > 1 ? `Ordered ${timesOrdered}×` : 'Previously ordered';
    if (matched) {
      return {
        ...matched,
        variantId: li.variantId || matched.variantId || null,
        meta,
      };
    }

    return {
      handle: null,
      title: li.title || 'Previous item',
      brand: '',
      type: '',
      price: Number(li.price?.amount ?? 0),
      compareAt: null,
      images: li.image?.url ? [li.image.url] : [],
      sku: li.sku || '',
      available: Boolean(li.variantId),
      variantId: li.variantId || null,
      meta,
    };
  });
}

/* ------------------------------------------------------------- collections */

export async function getCollections() {
  if (!isConfigured) return collectionsJson;
  const nodes = [];
  let after = null;
  for (let i = 0; i < 4; i += 1) {
    const d = await storefront(QUERY_COLLECTIONS, { first: 100, after });
    nodes.push(...(d.collections?.nodes || []));
    if (!d.collections?.pageInfo?.hasNextPage) break;
    after = d.collections.pageInfo.endCursor;
  }

  const byShopifyHandle = new Map(nodes.map((n) => [n.handle, n]));
  const seen = new Set();
  const ordered = [];

  // Keep the design's 14 core collections first with their titles, subtitles and tints.
  for (const design of collectionsJson) {
    const shopifyHandle = SHOPIFY_COLLECTION_ALIASES[design.handle] || design.handle;
    const match = byShopifyHandle.get(shopifyHandle) || byShopifyHandle.get(design.handle);
    if (!match) continue;
    seen.add(match.handle);
    ordered.push({
      handle: design.handle,
      title: design.title || match.title,
      subtitle: design.subtitle || (match.description || '').slice(0, 120),
      tint: design.tint || '#F5F5F7',
      productHandles: [],
    });
  }

  for (const n of nodes) {
    if (seen.has(n.handle) || n.handle === 'frontpage') continue;
    ordered.push({
      handle: n.handle,
      title: n.title,
      subtitle: (n.description || '').slice(0, 120),
      tint: '#F5F5F7',
      productHandles: [],
    });
  }

  return ordered;
}

export async function getCollection(handle) {
  if (!isConfigured) {
    const c = collectionsJson.find((x) => x.handle === handle);
    if (!c) return null;
    return { ...c, products: await getProducts(c.productHandles) };
  }
  const shopifyHandle = SHOPIFY_COLLECTION_ALIASES[handle] || handle;
  const d = await storefront(QUERY_COLLECTION, { handle: shopifyHandle, first: 60 });
  const c = toCollection(d.collection);
  if (!c) return null;
  const designHandle = resolveDesignCollectionHandle(shopifyHandle);
  const design = collectionsJson.find((x) => x.handle === designHandle || x.handle === handle);
  return {
    ...c,
    handle: design?.handle || handle,
    title: design?.title || c.title,
    subtitle: design?.subtitle || c.subtitle,
    tint: design?.tint || c.tint,
  };
}

export async function getCollectionProducts(handle) {
  const c = await getCollection(handle);
  return c ? c.products : [];
}

/* ------------------------------------------------------------------ extras */

export async function getRelated(handle, limit = 6) {
  if (!isConfigured) {
    const p = BY_HANDLE.get(handle);
    if (!p) return [];
    const sameBrand = productsJson.filter((x) => x.handle !== handle && x.brand === p.brand);
    const pool = sameBrand.length >= limit ? sameBrand : productsJson.filter((x) => x.handle !== handle);
    return pool.slice(0, limit);
  }
  const p = await getProduct(handle);
  if (!p) return [];
  const d = await storefront(QUERY_SEARCH, { query: p.brand || p.type || p.title, first: limit + 4 });
  return (d.search?.nodes || []).map(toProduct).filter((x) => x && x.handle !== handle).slice(0, limit);
}

export async function searchProducts(q, limit = 60) {
  const needle = String(q || '').trim();
  if (!needle) return [];
  if (!isConfigured) {
    const terms = needle.toLowerCase().split(/\s+/);
    return productsJson
      .filter((p) => {
        const hay = `${p.title} ${p.brand} ${p.type} ${(p.tags || []).join(' ')}`.toLowerCase();
        return terms.every((t) => hay.includes(t));
      })
      .slice(0, limit);
  }
  const d = await storefront(QUERY_SEARCH, { query: needle, first: limit });
  return (d.search?.nodes || []).map(toProduct).filter(Boolean);
}

export async function getBrands(limit = 12) {
  const all = isConfigured ? await getAllProducts() : productsJson;
  const counts = new Map();
  for (const p of all) {
    if (!p.brand) continue;
    counts.set(p.brand, (counts.get(p.brand) || 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([name, count]) => ({ name, count, handle: name.toLowerCase().replace(/[^a-z0-9]+/g, '-') }));
}
