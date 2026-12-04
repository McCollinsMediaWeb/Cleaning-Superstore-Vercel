/* =============================================================================
   SIGNED-IN CUSTOMER SUMMARY FOR HOMEPAGE HERO
   Prepared by McCollins Media.
   ============================================================================= */
import { NextResponse } from 'next/server';
import {
  ACCESS_COOKIE,
  EXP_COOKIE,
  REFRESH_COOKIE,
  clearAuthCookies,
  customerGraphql,
  isCustomerAccountConfigured,
  refreshCustomerToken,
  setAuthCookies,
} from '@/lib/customer-account';
import { QUERY_CUSTOMER_ORDERS } from '@/lib/shopify-queries';
import { resolveOrderLineItems } from '@/lib/data';

function formatRelativeDays(iso) {
  if (!iso) return 'recently';
  const diffDays = Math.floor((Date.now() - new Date(iso).getTime()) / (24 * 60 * 60 * 1000));
  if (!Number.isFinite(diffDays) || diffDays <= 0) return 'today';
  if (diffDays === 1) return 'yesterday';
  if (diffDays < 30) return `${diffDays} days ago`;
  return new Date(iso).toLocaleDateString('en-AE', { day: 'numeric', month: 'short' });
}

export async function GET(request) {
  if (!isCustomerAccountConfigured()) {
    return NextResponse.json({ signedIn: false });
  }

  let accessToken = request.cookies.get(ACCESS_COOKIE)?.value || '';
  const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value || '';
  const expRaw = Number(request.cookies.get(EXP_COOKIE)?.value || 0);

  if (!accessToken && !refreshToken) {
    return NextResponse.json({ signedIn: false });
  }

  let refreshedTokens = null;
  const isFresh = Boolean(accessToken) && (!expRaw || expRaw > Date.now() + 60_000);
  if (!isFresh && refreshToken) {
    try {
      refreshedTokens = await refreshCustomerToken(refreshToken);
      accessToken = refreshedTokens.access_token;
    } catch {
      const res = NextResponse.json({ signedIn: false });
      clearAuthCookies(res);
      return res;
    }
  }

  let customer;
  try {
    const data = await customerGraphql(accessToken, QUERY_CUSTOMER_ORDERS, { first: 10 });
    customer = data?.customer || null;
  } catch (err) {
    if (err?.status === 401 && refreshToken && !refreshedTokens) {
      try {
        refreshedTokens = await refreshCustomerToken(refreshToken);
        accessToken = refreshedTokens.access_token;
        const data = await customerGraphql(accessToken, QUERY_CUSTOMER_ORDERS, { first: 10 });
        customer = data?.customer || null;
      } catch {
        const res = NextResponse.json({ signedIn: false });
        clearAuthCookies(res);
        return res;
      }
    } else {
      return NextResponse.json({ signedIn: false });
    }
  }

  if (!customer) {
    return NextResponse.json({ signedIn: false });
  }

  const orders = customer.orders?.nodes || [];
  const inProgressCount = orders.filter((o) => {
    const f = (o.fulfillmentStatus || '').toUpperCase();
    return f && f !== 'FULFILLED';
  }).length;

  let usualOrder = null;
  if (orders.length > 0) {
    const latest = orders[0];
    const resolved = await resolveOrderLineItems([latest]);
    const byKey = new Map(resolved.map((item) => [item.variantId || item.title, item]));
    const items = (latest.lineItems?.nodes || []).map((li) => {
      const match = byKey.get(li.variantId || li.title);
      return {
        handle: match?.handle || null,
        title: li.title,
        price: match?.price ?? Number(li.price?.amount || 0),
        compareAt: match?.compareAt || null,
        image: match?.images?.[0] || li.image?.url || null,
        variantId: li.variantId || match?.variantId || null,
        quantity: Math.max(1, Number(li.quantity || 1)),
      };
    });
    const totalQty = items.reduce((sum, it) => sum + it.quantity, 0);
    const computedTotal = items.reduce((sum, it) => sum + it.price * it.quantity, 0);
    usualOrder = {
      name: latest.name,
      when: formatRelativeDays(latest.processedAt),
      totalQty,
      total: Number(latest.totalPrice?.amount || computedTotal),
      items,
    };
  }

  const firstName =
    customer.firstName ||
    customer.displayName?.split(/\s+/)[0] ||
    customer.emailAddress?.emailAddress?.split('@')[0] ||
    '';

  const res = NextResponse.json({
    signedIn: true,
    customer: {
      firstName,
      fullName: customer.displayName || [customer.firstName, customer.lastName].filter(Boolean).join(' '),
      initial: (firstName[0] || 'C').toUpperCase(),
    },
    ordersCount: orders.length,
    inProgressCount,
    usualOrder,
  });

  if (refreshedTokens) {
    setAuthCookies(res, refreshedTokens);
  }
  return res;
}
