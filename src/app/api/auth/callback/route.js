/* =============================================================================
   CUSTOMER ACCOUNT OAUTH CALLBACK (PKCE)
   Prepared by McCollins Media.
   ============================================================================= */
import { NextResponse } from 'next/server';
import {
  OAUTH_COOKIE,
  exchangeCodeForTokens,
  getRequestOrigin,
  isCustomerAccountConfigured,
  safeEqual,
  sanitizeReturnTo,
  setAuthCookies,
} from '@/lib/customer-account';

function failRedirect(origin, code) {
  const res = NextResponse.redirect(new URL(`/account?auth_error=${encodeURIComponent(code)}`, origin));
  res.cookies.set(OAUTH_COOKIE, '', { httpOnly: true, path: '/', maxAge: 0 });
  return res;
}

export async function GET(request) {
  const origin = getRequestOrigin(request);
  if (!isCustomerAccountConfigured()) {
    return failRedirect(origin, 'not-configured');
  }

  const { searchParams } = new URL(request.url);
  const oauthError = searchParams.get('error');
  if (oauthError) {
    return failRedirect(origin, oauthError);
  }

  const code = searchParams.get('code') || '';
  const state = searchParams.get('state') || '';
  if (!code || !state) {
    return failRedirect(origin, 'missing-code');
  }

  let stored;
  try {
    const raw = request.cookies.get(OAUTH_COOKIE)?.value || '';
    stored = raw ? JSON.parse(raw) : null;
  } catch {
    stored = null;
  }

  if (!stored?.codeVerifier || !safeEqual(state, stored.state)) {
    return failRedirect(origin, 'invalid-state');
  }

  try {
    const redirectUri = `${origin}/api/auth/callback`;
    const tokens = await exchangeCodeForTokens({
      code,
      codeVerifier: stored.codeVerifier,
      redirectUri,
    });

    const returnTo = sanitizeReturnTo(stored.returnTo, '/account');
    const response = NextResponse.redirect(new URL(returnTo, origin));
    response.cookies.set(OAUTH_COOKIE, '', { httpOnly: true, path: '/', maxAge: 0 });
    setAuthCookies(response, tokens);
    return response;
  } catch (err) {
    console.error('[auth/callback]', err?.message || err);
    return failRedirect(origin, 'token-exchange-failed');
  }
}
