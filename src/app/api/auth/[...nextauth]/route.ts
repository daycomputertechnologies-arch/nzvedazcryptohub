import { NextResponse } from 'next/server';
import type { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';

export const authOptions: NextAuthOptions = {
  pages: {
    signIn: '/auth/login',
  },
  session: {
    strategy: 'jwt',
  },
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'text', placeholder: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        const res = await fetch('/api/auth/signin', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: credentials?.email, password: credentials?.password }),
        });
        const data = await res.json();
        if (res.ok && data.data) {
          return {
            id: data.data.user?.id,
            email: data.data.user?.email,
            role: data.data.user?.role,
            name: data.data.user?.fullName,
          };
        }
        return null;
      },
    }),
  ],
};

export async function GET() {
  return NextResponse.json({ status: 'ok' });
}
