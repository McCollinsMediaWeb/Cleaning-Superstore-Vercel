/* =============================================================================
   CUSTOMER ACCOUNT LOGOUT
   Prepared by McCollins Media.
   ============================================================================= */
import { NextResponse } from 'next/server';
import {
  ID_COOKIE,
  clearAuthCookies,
  discoverCustomerEndpoints,
  getRequestOrigin,
  isCustomerAccountConfigured,
} from '@/lib/customer-account';

async function handleLogout(request) {
  const origin = getRequestOrigin(request);
  const idToken = request.cookies.get(ID_COOKIE)?.value || '';
  const postLogoutUri = `${origin}/`;

  let target = `${origin}/account`;
  if (isCustomerAccountConfigured() && idToken) {
    try {
      const { logoutEndpoint } = await discoverCustomerEndpoints();
      const url = new URL(logoutEndpoint);
      url.searchParams.set('id_token_hint', idToken);
      url.searchParams.set('post_logout_redirect_uri', postLogoutUri);
      target = url.toString();
    } catch {
      target = `${origin}/account`;
    }
  }

  const response = NextResponse.redirect(target);
  clearAuthCookies(response);
  return response;
}

export async function GET(request) {
  return handleLogout(request);
}

export async function POST(request) {
  return handleLogout(request);
}
