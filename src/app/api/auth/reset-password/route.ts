import { sendPasswordResetEmail } from '@/lib/auth/actions';
import type { NextRequest } from 'next/server';

export async function POST(request: NextRequest) {
  const { email } = await request.json();

  if (!email) {
    return new Response(JSON.stringify({ error: 'email required' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const result = await sendPasswordResetEmail(email);

  if (result.error) {
    return new Response(JSON.stringify({ error: result.error }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  return new Response(JSON.stringify({ data: result.data }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}
