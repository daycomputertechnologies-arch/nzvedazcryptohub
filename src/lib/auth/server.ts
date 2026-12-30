import { createServerClient, type CookieOptions } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { AUTH_COOKIE_NAMES, getAuthGroupConfig, type AccountGroup } from "./groups";

export type SupabaseCookieStore = {
  getAll(): Array<{ name: string; value: string }>;
  setAll(cookies: Array<{ name: string; value: string; options?: CookieOptions }>): void;
};

function isExpectedReadOnlyCookieError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;

  return (
    error.message.includes("Cookies can only be modified in a Server Action or Route Handler") ||
    error.message.includes("cookies().set")
  );
}

export async function createServerSupabaseClient(
  group: AccountGroup,
  store?: SupabaseCookieStore,
): Promise<SupabaseClient> {
  const config = getAuthGroupConfig(group);

  if (!config) {
    throw new Error(`Supabase auth is not configured for ${group}.`);
  }

  let cookieStore = store;

  if (!cookieStore) {
    const nextCookies = await cookies();
    cookieStore = {
      getAll() {
        return nextCookies.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            nextCookies.set(name, value, options);
          }
        } catch (error) {
          if (!isExpectedReadOnlyCookieError(error)) {
            throw error;
          }
        }
      },
    };
  }

  const activeCookieStore = cookieStore;

  return createServerClient(config.url, config.anonKey, {
    cookieOptions: { name: AUTH_COOKIE_NAMES[group] },
    cookies: {
      getAll() {
        return activeCookieStore.getAll();
      },
      setAll(cookiesToSet) {
        activeCookieStore.setAll(cookiesToSet);
      },
    },
  });
}
