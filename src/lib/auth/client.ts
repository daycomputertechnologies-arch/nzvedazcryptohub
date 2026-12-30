import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { AUTH_COOKIE_NAMES, getAuthGroupConfig, type AccountGroup } from "./groups";

export function createBrowserSupabaseClient(group: AccountGroup): SupabaseClient {
  const config = getAuthGroupConfig(group);

  if (!config) {
    throw new Error(`Supabase auth is not configured for ${group}.`);
  }

  return createBrowserClient(config.url, config.anonKey, {
    cookieOptions: { name: AUTH_COOKIE_NAMES[group] },
  });
}
