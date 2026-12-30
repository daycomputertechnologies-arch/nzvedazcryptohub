import { NextResponse, type NextRequest } from "next/server";
import {
  handleAuthCallback,
  type AuthCookieNamesByGroup,
  type CallbackCookie,
} from "@/lib/auth/callback";
import {
  AUTH_COOKIE_NAMES,
  getAuthGroupConfig,
  getSiteUrl,
  isAuthCookieName,
  parseAccountGroup,
} from "@/lib/auth/groups";
import { createServerSupabaseClient } from "@/lib/auth/server";
import { getVerifiedAccount } from "@/lib/auth/session";
import { buildAuthPageHref, buildSiteUrl } from "@/lib/auth/urls";
import { sendWelcomeEmailIfNeeded } from "@/lib/email/resend";

export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const rawGroup = url.searchParams.get("group");
  const group =
    rawGroup === null || rawGroup.trim() === "" ? "general" : parseAccountGroup(rawGroup);
  const siteUrl = getSiteUrl();

  if (!siteUrl) {
    return NextResponse.redirect(
      new URL(
        buildAuthPageHref("/login", { group: group ?? "general", error: "unavailable" }),
        request.nextUrl.origin,
      ),
    );
  }

  if (!group) {
    return NextResponse.redirect(
      new URL(
        buildSiteUrl(siteUrl, buildAuthPageHref("/login", { group: "general", error: "invalid-group" })),
      ),
    );
  }

  const config = getAuthGroupConfig(group);
  if (!config) {
    return NextResponse.redirect(
      new URL(buildSiteUrl(siteUrl, buildAuthPageHref("/login", { group, error: "unavailable" }))),
    );
  }

  const code = url.searchParams.get("code");
  const next = url.searchParams.get("next");
  const requestCookies = request.cookies.getAll();
  const writes: CallbackCookie[] = [];
  const authCookieNames: AuthCookieNamesByGroup = {
    general: {
      base: AUTH_COOKIE_NAMES.general,
      chunks: requestCookies
        .filter(
          (cookie) =>
            cookie.name !== AUTH_COOKIE_NAMES.general && isAuthCookieName(cookie.name, "general"),
        )
        .map((cookie) => cookie.name),
    },
    mentee: {
      base: AUTH_COOKIE_NAMES.mentee,
      chunks: requestCookies
        .filter(
          (cookie) =>
            cookie.name !== AUTH_COOKIE_NAMES.mentee && isAuthCookieName(cookie.name, "mentee"),
        )
        .map((cookie) => cookie.name),
    },
  };

  const supabase = await createServerSupabaseClient(group, {
    getAll: () => requestCookies,
    setAll: (cookiesToSet) => {
      for (const cookie of cookiesToSet) {
        writes.push({ name: cookie.name, value: cookie.value, options: cookie.options });
      }
    },
  });

  const clearedByDeps = new Set<string>();
  const outcome = await handleAuthCallback({
    code,
    group,
    next,
    exchangeCode: async (exchangeCode) => {
      const { error } = await supabase.auth.exchangeCodeForSession(exchangeCode);
      return { error };
    },
    loadUser: () => getVerifiedAccount(supabase, group),
    sendWelcome: (account) => sendWelcomeEmailIfNeeded(account, supabase),
    deps: {
      authCookieNames,
      collectCookieWrites: () => writes,
      clearAuthCookies: (targetGroup) => {
        const names = authCookieNames[targetGroup];
        for (const name of [names.base, ...names.chunks]) clearedByDeps.add(name);
      },
      signOutGroup: async (targetGroup) => {
        if (targetGroup !== group) return;
        try {
          await supabase.auth.signOut({ scope: "local" });
        } catch {
          // The response still clears this group's browser cookies.
        }
      },
    },
  });

  const target = buildSiteUrl(siteUrl, outcome.location);
  const response = NextResponse.redirect(new URL(target));

  if (outcome.kind === "redirect") {
    for (const cookie of outcome.setCookies) {
      response.cookies.set(cookie.name, cookie.value, cookie.options);
    }
    for (const name of new Set([...outcome.clearedCookieNames, ...clearedByDeps])) {
      response.cookies.set(name, "", { path: "/", maxAge: 0 });
    }
  }

  return response;
}
