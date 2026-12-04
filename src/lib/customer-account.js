/* =============================================================================
   SHOPIFY CUSTOMER ACCOUNT API CLIENT & OAUTH 2.0 PKCE HELPERS
   Prepared by McCollins Media.

   Runs passwordless OAuth 2.0 + PKCE against Shopify's Customer Account API.
   Does nothing until both environment variables exist:

     NEXT_PUBLIC_CUSTOMER_ACCOUNT_CLIENT_ID
     NEXT_PUBLIC_CUSTOMER_ACCOUNT_SHOP_ID

   Until then `isCustomerAccountConfigured()` is false and /account + /orders
   stay in their unauthenticated fallback state.
   ============================================================================= */
import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import { SHOPIFY_API_VERSION } from '@/lib/shopify';
import { QUERY_CUSTOMER_PROFILE, QUERY_CUSTOMER_ORDERS } from '@/lib/shopify-queries';
import { site } from '@/lib/site';

export const OAUTH_COOKIE = 'cs_ca_oauth';
export const ACCESS_COOKIE = 'cs_ca_access';
export const REFRESH_COOKIE = 'cs_ca_refresh';
export const ID_COOKIE = 'cs_ca_id';
export const EXP_COOKIE = 'cs_ca_exp';
export const SIGNED_IN_COOKIE = 'cs_ca_signed_in';

const DISCOVERY_TTL_MS = 5 * 60 * 1000;
let cachedDiscovery = { key: '', expiresAt: 0, value: null };

export function getCustomerAccountConfig() {
  return {
    clientId: (process.env.NEXT_PUBLIC_CUSTOMER_ACCOUNT_CLIENT_ID || '').trim(),
    shopId: (process.env.NEXT_PUBLIC_CUSTOMER_ACCOUNT_SHOP_ID || '').trim(),
    storeDomain: (process.env.SHOPIFY_STORE_DOMAIN || '')
      .trim()
      .replace(/^https?:\/\//i, '')
      .replace(/\/+$/, ''),
  };
}

export function isCustomerAccountConfigured() {
  const { clientId, shopId } = getCustomerAccountConfig();
  return Boolean(clientId && shopId);
}

/** Resolve public request origin (supports Vercel previews and reverse proxies). */
export function getRequestOrigin(request) {
  const fwdHost = request.headers.get('x-forwarded-host');
  const fwdProto = request.headers.get('x-forwarded-proto') || 'https';
  if (fwdHost) {
    return `${fwdProto.split(',')[0].trim()}://${fwdHost.split(',')[0].trim()}`;
  }
  try {
    return new URL(request.url).origin;
  } catch {
    return site.url;
  }
}

export function sanitizeReturnTo(raw, fallback = '/account') {
  if (!raw || typeof raw !== 'string') return fallback;
  if (!raw.startsWith('/') || raw.startsWith('//')) return fallback;
  return raw;
}

/* ---------------------------------------------------------------- PKCE & CSRF */

export function randomToken(bytes = 32) {
  return crypto.randomBytes(bytes).toString('base64url');
}

export function createPkcePair() {
  const codeVerifier = randomToken(48);
  const codeChallenge = crypto.createHash('sha256').update(codeVerifier).digest('base64url');
  return { codeVerifier, codeChallenge };
}

export function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/* -------------------------------------------------------- Endpoint Discovery */

async function fetchJson(url) {
  const res = await fetch(url, { next: { revalidate: 300 } });
  if (!res.ok) throw new Error(`Discovery ${url} responded ${res.status}`);
  return res.json();
}

export async function discoverCustomerEndpoints() {
  const { shopId, storeDomain } = getCustomerAccountConfig();
  if (!shopId) {
    throw new Error('Customer Account API is not configured. Set NEXT_PUBLIC_CUSTOMER_ACCOUNT_SHOP_ID.');
  }

  const cacheKey = `${shopId}|${storeDomain}`;
  if (cachedDiscovery.key === cacheKey && cachedDiscovery.expiresAt > Date.now() && cachedDiscovery.value) {
    return cachedDiscovery.value;
  }

  const defaults = {
    authorizationEndpoint:
      process.env.SHOPIFY_CUSTOMER_AUTH_URL ||
      `https://shopify.com/authentication/${shopId}/oauth/authorize`,
    tokenEndpoint:
      process.env.SHOPIFY_CUSTOMER_TOKEN_URL ||
      `https://shopify.com/authentication/${shopId}/oauth/token`,
    logoutEndpoint:
      process.env.SHOPIFY_CUSTOMER_LOGOUT_URL ||
      `https://shopify.com/authentication/${shopId}/logout`,
    graphqlEndpoint:
      process.env.SHOPIFY_CUSTOMER_GRAPHQL_URL ||
      `https://shopify.com/${shopId}/account/customer/api/${SHOPIFY_API_VERSION}/graphql`,
  };

  const baseHost = storeDomain ? `https://${storeDomain}` : `https://shopify.com/${shopId}`;
  try {
    const oidcData = await fetchJson(`${baseHost}/.well-known/openid-configuration`).catch(() => null);

    const resolved = {
      authorizationEndpoint:
        process.env.SHOPIFY_CUSTOMER_AUTH_URL ||
        oidcData?.authorization_endpoint ||
        defaults.authorizationEndpoint,
      // Keep server-to-server token & GraphQL calls on shopify.com so Cloudflare
      // WAF on a custom account.* domain never 403-blocks serverless fetch().
      tokenEndpoint:
        process.env.SHOPIFY_CUSTOMER_TOKEN_URL ||
        defaults.tokenEndpoint,
      logoutEndpoint:
        process.env.SHOPIFY_CUSTOMER_LOGOUT_URL ||
        oidcData?.end_session_endpoint ||
        defaults.logoutEndpoint,
      graphqlEndpoint:
        process.env.SHOPIFY_CUSTOMER_GRAPHQL_URL ||
        defaults.graphqlEndpoint,
    };

    cachedDiscovery = { key: cacheKey, expiresAt: Date.now() + DISCOVERY_TTL_MS, value: resolved };
    return resolved;
  } catch {
    return defaults;
  }
}

/* ----------------------------------------------------------- Token Exchange */

async function postTokenForm(params) {
  const { tokenEndpoint } = await discoverCustomerEndpoints();
  const body = new URLSearchParams(params);
  const res = await fetch(tokenEndpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
    cache: 'no-store',
  });

  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json.access_token) {
    const detail = json.error_description || json.error || `${res.status} ${res.statusText}`;
    throw new Error(`Shopify token exchange failed: ${detail}`);
  }
  return json;
}

export async function exchangeCodeForTokens({ code, codeVerifier, redirectUri }) {
  const { clientId } = getCustomerAccountConfig();
  return postTokenForm({
    grant_type: 'authorization_code',
    client_id: clientId,
    redirect_uri: redirectUri,
    code,
    code_verifier: codeVerifier,
  });
}

export async function refreshCustomerToken(refreshToken) {
  const { clientId } = getCustomerAccountConfig();
  return postTokenForm({
    grant_type: 'refresh_token',
    client_id: clientId,
    refresh_token: refreshToken,
  });
}

/* ----------------------------------------------------------- Cookie Helpers */

function cookieBaseOpts(maxAge) {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    ...(typeof maxAge === 'number' ? { maxAge } : {}),
  };
}

export function setAuthCookies(response, tokens) {
  const expiresIn = Math.max(60, Number(tokens.expires_in || 7200));
  const expiresAt = Date.now() + expiresIn * 1000;
  const longMaxAge = 30 * 24 * 60 * 60;

  response.cookies.set(ACCESS_COOKIE, tokens.access_token, cookieBaseOpts(expiresIn));
  response.cookies.set(EXP_COOKIE, String(expiresAt), cookieBaseOpts(longMaxAge));
  if (tokens.refresh_token) {
    response.cookies.set(REFRESH_COOKIE, tokens.refresh_token, cookieBaseOpts(longMaxAge));
  }
  if (tokens.id_token) {
    response.cookies.set(ID_COOKIE, tokens.id_token, cookieBaseOpts(longMaxAge));
  }
  response.cookies.set(SIGNED_IN_COOKIE, '1', {
    ...cookieBaseOpts(longMaxAge),
    httpOnly: false,
  });
}

export function clearAuthCookies(response) {
  for (const name of [ACCESS_COOKIE, REFRESH_COOKIE, ID_COOKIE, EXP_COOKIE, OAUTH_COOKIE]) {
    response.cookies.set(name, '', cookieBaseOpts(0));
  }
  response.cookies.set(SIGNED_IN_COOKIE, '', {
    ...cookieBaseOpts(0),
    httpOnly: false,
  });
}

/* ------------------------------------------------------- GraphQL Execution */

export async function customerGraphql(accessToken, query, variables = {}) {
  const { graphqlEndpoint } = await discoverCustomerEndpoints();
  const res = await fetch(graphqlEndpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      // Shopify Customer Account API expects the raw shcat_ token without Bearer.
      Authorization: accessToken,
    },
    body: JSON.stringify({ query, variables }),
    cache: 'no-store',
  });

  if (res.status === 401) {
    const err = new Error('Customer session expired');
    err.status = 401;
    throw err;
  }

  if (!res.ok) {
    throw new Error(`Customer Account API responded ${res.status} ${res.statusText}`);
  }

  const json = await res.json();
  if (json.errors?.length) {
    throw new Error(`Customer GraphQL: ${json.errors.map((e) => e.message).join(' | ')}`);
  }
  return json.data;
}

/**
 * Resolves the signed-in customer's valid access token from Next.js request cookies.
 * Returns null if unauthenticated or Customer Account API is not configured.
 */
export async function getActiveCustomerToken() {
  if (!isCustomerAccountConfigured()) return null;
  const store = await cookies();
  const accessToken = store.get(ACCESS_COOKIE)?.value || '';
  const refreshToken = store.get(REFRESH_COOKIE)?.value || '';
  const expRaw = Number(store.get(EXP_COOKIE)?.value || 0);

  const isFresh = Boolean(accessToken) && (!expRaw || expRaw > Date.now() + 60_000);
  if (isFresh) return accessToken;

  if (refreshToken) {
    try {
      const refreshed = await refreshCustomerToken(refreshToken);
      return refreshed.access_token || null;
    } catch {
      return null;
    }
  }

  return accessToken || null;
}

export async function getCustomerProfile() {
  const token = await getActiveCustomerToken();
  if (!token) return null;
  try {
    const data = await customerGraphql(token, QUERY_CUSTOMER_PROFILE);
    return data?.customer || null;
  } catch {
    return null;
  }
}

export async function getCustomerOrders(first = 10) {
  const token = await getActiveCustomerToken();
  if (!token) return null;
  try {
    const data = await customerGraphql(token, QUERY_CUSTOMER_ORDERS, { first });
    return data?.customer || null;
  } catch {
    return null;
  }
}
