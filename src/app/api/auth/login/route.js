/* =============================================================================
   CUSTOMER ACCOUNT OAUTH LOGIN (PKCE)
   Prepared by McCollins Media.
   ============================================================================= */
import { NextResponse } from 'next/server';
import {
  OAUTH_COOKIE,
  createPkcePair,
  discoverCustomerEndpoints,
  getCustomerAccountConfig,
  getRequestOrigin,
  isCustomerAccountConfigured,
  randomToken,
  sanitizeReturnTo,
} from '@/lib/customer-account';

export async function GET(request) {
  const origin = getRequestOrigin(request);
  const { searchParams } = new URL(request.url);
  const returnTo = sanitizeReturnTo(searchParams.get('returnTo'), '/account');

  if (!isCustomerAccountConfigured()) {
    return NextResponse.redirect(new URL('/account?auth_error=not-configured', origin));
  }

  try {
    const { clientId } = getCustomerAccountConfig();
    const { authorizationEndpoint } = await discoverCustomerEndpoints();
    const { codeVerifier, codeChallenge } = createPkcePair();
    const state = randomToken(24);
    const nonce = randomToken(24);
    const redirectUri = `${origin}/api/auth/callback`;

    const authUrl = new URL(authorizationEndpoint);
    authUrl.searchParams.set('client_id', clientId);
    authUrl.searchParams.set('scope', 'openid email customer-account-api:full');
    authUrl.searchParams.set('response_type', 'code');
    authUrl.searchParams.set('redirect_uri', redirectUri);
    authUrl.searchParams.set('state', state);
    authUrl.searchParams.set('nonce', nonce);
    authUrl.searchParams.set('code_challenge', codeChallenge);
    authUrl.searchParams.set('code_challenge_method', 'S256');

    const response = NextResponse.redirect(authUrl.toString());
    response.cookies.set(
      OAUTH_COOKIE,
      JSON.stringify({ state, codeVerifier, nonce, returnTo }),
      {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        path: '/',
        maxAge: 600,
      }
    );
    return response;
  } catch {
    return NextResponse.redirect(new URL('/account?auth_error=discovery-failed', origin));
  }
}
