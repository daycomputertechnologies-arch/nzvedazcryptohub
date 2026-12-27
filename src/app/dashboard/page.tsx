import { useEffect, useState } from 'react';

export default function DashboardPage() {
  const [user, setUser] = useState<{ email?: string; role?: string } | null>(null);

  // Read the sb-session cookie on mount
  useEffect(() => {
    const cookie = document.cookie
      .split('; ')
      .find((row) => row.startsWith('sb-session='));
    if (cookie) {
      const email = cookie.split('=')[1];
      setUser({ email, role: 'mentee' });
    }
  }, []);

  if (!user) {
    // No session – redirect to login
    const url = new URL('/auth/login', window.location.origin);
    url.searchParams.set('callbackUrl', window.location.pathname);
    window.location.href = url.toString();
    return null;
  }

  return (
    <div style={{ maxWidth: 600, margin: '2rem auto', padding: '1.5rem' }}>
      <h1>Dashboard</h1>
      <p>
        Hello, <strong>{user.email}</strong> ({user.role})
      </p>
      <button
        onClick={async () => {
          // Clear the sb-session cookie
          document.cookie =
            'sb-session=; Path=/; Max-Age=0; SameSite=Lax';
          // Redirect to login
          const url = new URL('/auth/login', window.location.origin);
          url.searchParams.set('callbackUrl', window.location.pathname);
          window.location.href = url.toString();
        }}
      >
        Sign out
      </button>
    </div>
  );
}
