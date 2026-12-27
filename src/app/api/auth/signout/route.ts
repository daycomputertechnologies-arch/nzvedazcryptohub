import { NextResponse } from 'next/server';

export async function GET() {
  // Clear the sb-session cookie
  const redirect = NextResponse.redirect(new URL('/auth/login', '/'));
  redirect.cookies.set('sb-session', '', {
    httpOnly: false,
    path: '/',
    maxAge: 0,
    sameSite: 'lax',
  });
  return redirect;
}

export async function POST() {
  return GET();
}
