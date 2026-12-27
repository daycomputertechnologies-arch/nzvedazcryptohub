import { createClient, SupabaseClient } from '@supabase/supabase-js';

// These two values come from .env.local (no NEXT_PUBLIC_ prefix).
const supabaseUrl = process.env.MENTEE_SUPABASE_SERVICE_ROLE_URL!;
const supabaseKey = process.env.MENTEE_SUPABASE_SERVICE_ROLE_KEY!;

// Typed admin client – used inside API routes, server actions, or any
// server‑side code that needs to bypass RLS.
export const menteeSupabaseAdmin: SupabaseClient = createClient(
  supabaseUrl,
  supabaseKey,
  {
    // Disable automatic session handling; we manage auth ourselves.
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
);
