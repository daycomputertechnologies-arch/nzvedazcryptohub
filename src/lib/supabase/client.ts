import { createClient } from '@supabase/supabase-js';

// The public URL and anon key are injected by Next.js via NEXT_PUBLIC_ env vars.
export const menteeSupabase = createClient(
  process.env.NEXT_PUBLIC_MENTEE_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_MENTEE_SUPABASE_ANON_KEY!
);
