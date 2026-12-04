/* =============================================================================
   KEEPING THE SITE FRESH
   Prepared by McCollins Media.

   Vercel serves pre-built pages, so a price change in Shopify would not show
   until the page is rebuilt. This endpoint is what Shopify calls to say
   "that product changed, rebuild it".

   Set up in Shopify admin → Settings → Notifications → Webhooks:
     Event:  Product update   (also: Product delete, Collection update)
     URL:    https://YOUR-VERCEL-DOMAIN/api/revalidate?secret=THE_SECRET
     Format: JSON

   Then add REVALIDATE_SECRET in Vercel with the same value.
   Until that variable exists this endpoint refuses every request, so it is
   safe to deploy as-is.
   ============================================================================= */
import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { resolveDesignCollectionHandle } from '@/lib/data';

export async function POST(request) {
  const secret = process.env.REVALIDATE_SECRET;
  const given = new URL(request.url).searchParams.get('secret');

  if (!secret || given !== secret) {
    return NextResponse.json({ ok: false, reason: 'unauthorised' }, { status: 401 });
  }

  let body = {};
  try { body = await request.json(); } catch { /* Shopify ping with no body */ }

  const topic = (request.headers.get('x-shopify-topic') || '').toLowerCase();
  const handle = body?.handle || null;
  const paths = ['/', '/categories', '/collections'];

  if (topic.startsWith('collections/')) {
    if (handle) {
      paths.push(`/collections/${handle}`);
      const aliased = resolveDesignCollectionHandle(handle);
      if (aliased !== handle) paths.push(`/collections/${aliased}`);
    }
  } else {
    if (handle) paths.push(`/products/${handle}`);
    // Collections a product sits in are not in the webhook payload, so refresh
    // collection pages too. Keeps deals and category listings fresh.
    try { revalidatePath('/collections/[handle]', 'page'); } catch { /* ignore */ }
  }

  paths.forEach((p) => {
    try { revalidatePath(p); } catch { /* ignore a path that does not exist */ }
  });

  return NextResponse.json({ ok: true, revalidated: paths, at: Date.now() });
}

export async function GET() {
  return NextResponse.json({ ok: true, note: 'POST only. Used by Shopify webhooks.' });
}
