import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/lessons/:path*',
    '/api/auth/:path*',
  ],
};

export function middleware(request: NextRequest) {
  // Simple cookie‑based guard: if the session cookie is missing, send the user
  // to the login page. The sign‑in API sets `sb-session` cookie (the user's email).
  const sessionCookie = request.cookies.get('sb-session');

  if (!sessionCookie) {
    const url = new URL('/auth/login?callbackUrl=' + request.nextUrl.pathname, request.url);
    return NextResponse.redirect(url);
  }

  // Cookie present – allow the request to proceed.
  return NextResponse.next();
}
