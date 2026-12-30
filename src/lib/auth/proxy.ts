import { NextResponse, type NextRequest } from "next/server";
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import {
  AUTH_COOKIE_NAMES,
  AUTH_GROUPS,
  getAuthGroupConfig,
  isAuthCookieName,
} from "./groups";

export type CollectedCookie = {
  name: string;
  value: string;
  options?: CookieOptions;
};

type CreateClient = typeof createServerClient;

export function createAuthProxy({
  createClient = createServerClient,
}: {
  createClient?: CreateClient;
} = {}) {
  return async function proxy(request: NextRequest): Promise<NextResponse> {
    const requestCookies = request.cookies.getAll();
    const groups = AUTH_GROUPS.filter((group) => {
      if (getAuthGroupConfig(group) === null) return false;
      return requestCookies.some(({ name }) => isAuthCookieName(name, group));
    });

    if (groups.length === 0) {
      return NextResponse.next();
    }

    const writes: CollectedCookie[] = [];
    const responseHeaders = new Headers();

    for (const group of groups) {
      const config = getAuthGroupConfig(group);
      if (config === null) continue;

      const groupWrites: CollectedCookie[] = [];

      try {
        const client = createClient(config.url, config.anonKey, {
          cookieOptions: { name: AUTH_COOKIE_NAMES[group] },
          cookies: {
            getAll: () => requestCookies,
            setAll: (cookiesToSet, headers) => {
              for (const cookie of cookiesToSet) {
                groupWrites.push({
                  name: cookie.name,
                  value: cookie.value,
                  options: cookie.options,
                });
              }
              for (const [key, value] of Object.entries(headers ?? {})) {
                responseHeaders.set(key, value);
              }
            },
          },
        });

        await client.auth.getUser();
      } catch {
        // A failed refresh in one account group must not block the other.
      }

      if (groupWrites.length > 0) {
        const base = AUTH_COOKIE_NAMES[group];
        const writtenNames = new Set(groupWrites.map((cookie) => cookie.name));

        for (const { name } of requestCookies) {
          if (
            name === base ||
            !isAuthCookieName(name, group) ||
            writtenNames.has(name)
          ) {
            continue;
          }

          groupWrites.push({
            name,
            value: "",
            options: { path: "/", maxAge: 0 },
          });
        }
      }

      writes.push(...groupWrites);
    }

    if (writes.length === 0) {
      const response = NextResponse.next();
      for (const [key, value] of responseHeaders.entries()) {
        response.headers.set(key, value);
      }
      return response;
    }

    for (const cookie of writes) {
      const maxAge = cookie.options?.maxAge;
      const expired =
        cookie.value === "" || (typeof maxAge === "number" && maxAge <= 0);

      if (expired) {
        request.cookies.delete(cookie.name);
      } else {
        request.cookies.set(cookie.name, cookie.value);
      }
    }

    const response = NextResponse.next({
      request: { headers: new Headers(request.headers) },
    });

    for (const cookie of writes) {
      response.cookies.set(cookie.name, cookie.value, cookie.options);
    }

    for (const [key, value] of responseHeaders.entries()) {
      response.headers.set(key, value);
    }

    return response;
  };
}
