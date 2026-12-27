import { signIn } from '@/lib/auth/actions';
import { NextResponse } from 'next/server';

export async function POST(request: any) {
  const { email, password } = await request.json();

  if (!email || !password) {
    return new Response(JSON.stringify({ error: 'email and password required' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const result = await signIn(email, password);

  if (result.error) {
    return new Response(JSON.stringify({ error: result.error }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  // Set a simple session cookie so the middleware can recognise the user.
  const redirect = NextResponse.json({ data: result.data }, { status: 200 });
  redirect.cookies.set('sb-session', email, {
    httpOnly: false,
    path: '/',
    maxAge: 60 * 60 * 24 * 30, // 30 days
  });
  return redirect;
}
