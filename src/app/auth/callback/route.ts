import { NextResponse } from 'next/server';
import { menteeSupabase } from '@/lib/supabase/client';

export async function GET(request: Request) {
  // Supabase magic‑link / OAuth callback arrives with a `jwt` (or `code`) query parameter.
  const { searchParams } = new URL(request.url);
  const token = searchParams.get('jwt') || searchParams.get('code');

  if (!token) {
    // No token – redirect to the login page with an error flag.
    return NextResponse.redirect(new URL('/?error=missing_token', request.url));
  }

  try {
    // The Supabase client `auth.setSession` accepts an object with
    // `access_token` and optionally `refresh_token` (or a full session).
    // We pass the JWT as the `access_token` to log the user in.
    const { error } = await menteeSupabase.auth.setSession?.({ access_token: token, refresh_token: '' });

    if (error) {
      console.error('setSession error:', error);
      // If setting the session fails, fall back to a generic error page.
      return NextResponse.redirect(new URL('/?error=invalid_token', request.url));
    }

    // On success, redirect the user to their dashboard (or wherever you want).
    return NextResponse.redirect(new URL('/dashboard', request.url));
  } catch (err) {
    console.error('Unexpected callback error:', err);
    return NextResponse.redirect(new URL('/?error=unexpected', request.url));
  }
}
