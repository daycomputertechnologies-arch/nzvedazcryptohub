import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export function createMenteeAdminClient(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_MENTEE_SUPABASE_URL?.trim() ?? "";
  const serviceRoleKey = process.env.MENTEE_SUPABASE_SERVICE_ROLE_KEY?.trim() ?? "";
  if (!url || !serviceRoleKey) {
    throw new Error("Mentee service-role Supabase is not configured.");
  }
  return createClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
