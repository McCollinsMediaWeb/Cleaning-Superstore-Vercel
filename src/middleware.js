import { NextResponse } from 'next/server';

function shouldNoindex(request) {
  const flag = (process.env.NEXT_PUBLIC_NOINDEX || '').trim().toLowerCase();
  if (flag === 'true' || flag === '1') return true;
  if (flag === 'false' || flag === '0') return false;

  const host = (request.headers.get('host') || '').split(':')[0].toLowerCase();
  if (!host) return false;
  return host !== 'cleaningsuperstore.com' && host !== 'www.cleaningsuperstore.com';
}

export function middleware(request) {
  const response = NextResponse.next();
  if (shouldNoindex(request)) {
    response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  }
  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
