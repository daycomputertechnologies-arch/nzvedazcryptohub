import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { AUTH_GROUPS, AUTH_COOKIE_NAMES, getAuthGroupConfig, isAuthCookieName } from "@/lib/auth/groups";

async function signOut(request: NextRequest) {
  const response = NextResponse.redirect(new URL("/", request.url));
  for (const group of AUTH_GROUPS) {
    const config = getAuthGroupConfig(group);
    if (config) {
      try {
        const supabase = createServerClient(config.url, config.anonKey, {
          cookieOptions: { name: AUTH_COOKIE_NAMES[group] },
          cookies: {
            getAll: () => request.cookies.getAll(),
            setAll: (cookiesToSet) => {
              for (const c of cookiesToSet) response.cookies.set(c.name, c.value, c.options);
            },
          },
        });
        await supabase.auth.signOut({ scope: "local" });
      } catch {
        // ignore
      }
    }
    for (const { name } of request.cookies.getAll()) {
      if (isAuthCookieName(name, group)) response.cookies.set(name, "", { path: "/", maxAge: 0 });
    }
  }
  return response;
}

export async function GET(request: NextRequest) {
  return signOut(request);
}

export async function POST(request: NextRequest) {
  return signOut(request);
}
