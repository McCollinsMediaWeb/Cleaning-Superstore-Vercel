/* =============================================================================
   CHECKOUT HANDOFF
   Prepared by McCollins Media.

   The browser cart is for speed and feel. The real cart is created in Shopify
   at the moment the shopper checks out, here on the server, so the Storefront
   token is never exposed and stock, tax, shipping and discounts are all
   Shopify's own.

   The response is Shopify's checkoutUrl. The page then does a full-page
   redirect to it — Shopify blocks checkout inside an iframe, so a redirect is
   the only supported flow.

   POST body: { lines: [{ variantId, quantity }], discountCode?: "CS10" }
   Returns:   { ok: true, url } or { ok: false, reason }
   ============================================================================= */
import { NextResponse } from 'next/server';
import { isConfigured, storefront } from '@/lib/shopify';
import { MUTATION_CART_CREATE } from '@/lib/shopify-queries';

export async function POST(request) {
  if (!isConfigured) {
    return NextResponse.json(
      {
        ok: false,
        reason: 'not-configured',
        message:
          'Shopify is not connected yet. Add SHOPIFY_STORE_DOMAIN and SHOPIFY_STOREFRONT_TOKEN in Vercel.',
      },
      { status: 503 }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, reason: 'bad-request' }, { status: 400 });
  }

  const toVariantGid = (id) => {
    const raw = String(id).trim();
    return raw.startsWith('gid://') ? raw : `gid://shopify/ProductVariant/${raw}`;
  };

  const lines = (body?.lines || [])
    .filter((l) => l && l.variantId && Number(l.quantity) > 0)
    .map((l) => ({ merchandiseId: toVariantGid(l.variantId), quantity: Number(l.quantity) }));

  if (lines.length === 0) {
    return NextResponse.json({ ok: false, reason: 'empty-cart' }, { status: 400 });
  }

  try {
    const data = await storefront(
      MUTATION_CART_CREATE,
      { lines, discountCodes: body?.discountCode ? [body.discountCode] : [] },
      { revalidate: 0 }
    );

    const errs = data.cartCreate?.userErrors || [];
    if (errs.length) {
      return NextResponse.json(
        { ok: false, reason: 'shopify-rejected', message: errs.map((e) => e.message).join(' | ') },
        { status: 400 }
      );
    }

    const url = data.cartCreate?.cart?.checkoutUrl;
    if (!url) {
      return NextResponse.json({ ok: false, reason: 'no-checkout-url' }, { status: 502 });
    }

    return NextResponse.json({ ok: true, url });
  } catch (err) {
    return NextResponse.json(
      { ok: false, reason: 'shopify-error', message: String(err.message || err) },
      { status: 502 }
    );
  }
}
