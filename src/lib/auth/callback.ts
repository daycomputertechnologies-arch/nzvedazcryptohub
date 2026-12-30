import type { CookieOptions } from "@supabase/ssr";
import { isAuthCookieName, parseAccountGroup, recoveryCookieName, type AccountGroup } from "./groups";
import { resolveSafeNextPath, buildAuthPageHref } from "./urls";
import { createRecoveryMarker, isRecoveryMarkerValid, recoveryCookieOptions, RECOVERY_MARKER_TTL_SECONDS } from "./recovery";
import type { VerifiedAccount } from "./session";

export type AuthCookieNamesByGroup = Record<AccountGroup, { base: string; chunks: string[] }>;

export type CallbackCookie = {
  name: string;
  value: string;
  options?: CookieOptions;
};

export type AuthCallbackDeps = {
  authCookieNames: AuthCookieNamesByGroup;
  collectCookieWrites: () => CallbackCookie[];
  clearAuthCookies: (group: AccountGroup) => void;
  signOutGroup: (group: AccountGroup) => void | Promise<void>;
};

export type CallbackOutcome =
  | { kind: "redirect"; location: string; setCookies: CallbackCookie[]; clearedCookieNames: string[] }
  | { kind: "error"; location: string };

function loginLocation(group: AccountGroup, code: "callback-failed" | "email-unverified" | "invalid-group", next: string | null): string {
  const safeNext = resolveSafeNextPath(next);
  return buildAuthPageHref("/login", {
    group,
    ...(safeNext !== "/dashboard" ? { next: safeNext } : {}),
    error: code,
  });
}

function authCookieNamesForGroup(entry: { base: string; chunks: string[] }): string[] {
  return [entry.base, ...entry.chunks];
}

function redirectOutcome(
  location: string,
  setCookies: CallbackCookie[] = [],
  clearedCookieNames: string[] = [],
): CallbackOutcome {
  return { kind: "redirect", location, setCookies, clearedCookieNames };
}

export async function handleAuthCallback(input: {
  code: string | null;
  group: string | null;
  next: string | null;
  exchangeCode: (code: string) => Promise<{ error: unknown | null }>;
  loadUser: () => Promise<VerifiedAccount | null>;
  sendWelcome: (account: VerifiedAccount) => Promise<unknown>;
  deps: AuthCallbackDeps;
}): Promise<CallbackOutcome> {
  const rawGroup = input.group === null ? "" : input.group.trim();
  const group = rawGroup === "" ? "general" : parseAccountGroup(rawGroup);
  if (!group) return redirectOutcome(loginLocation("general", "invalid-group", input.next));

  if (!input.code) return redirectOutcome(loginLocation(group, "callback-failed", input.next));

  let exchangeFailed = false;
  try {
    const result = await input.exchangeCode(input.code);
    exchangeFailed = Boolean(result?.error);
  } catch {
    exchangeFailed = true;
  }
  if (exchangeFailed) return redirectOutcome(loginLocation(group, "callback-failed", input.next));

  let account: VerifiedAccount | null = null;
  try {
    account = await input.loadUser();
  } catch {
    account = null;
  }

  const selectedNames = authCookieNamesForGroup(input.deps.authCookieNames[group]);
  if (!account) {
    try {
      await input.deps.signOutGroup(group);
    } catch {
      // Clearing the browser cookies below still removes the local session.
    }
    try {
      input.deps.clearAuthCookies(group);
    } catch {
      // The route applies clearedCookieNames to the response independently.
    }
    return redirectOutcome(loginLocation(group, "email-unverified", input.next), [], [...new Set(selectedNames)]);
  }

  try {
    await input.sendWelcome(account);
  } catch {
    // Welcome delivery is best effort and never changes the callback outcome.
  }

  const selectedSet = new Set(selectedNames);
  const setCookies = input.deps
    .collectCookieWrites()
    .filter((cookie) => selectedSet.has(cookie.name) || isAuthCookieName(cookie.name, group));

  const safeNext = resolveSafeNextPath(input.next);
  const resolved = new URL(safeNext, "https://nzvedaz.invalid");

  if (resolved.pathname === "/reset-password") {
    return redirectOutcome(buildAuthPageHref("/reset-password", { group }), [
      ...setCookies,
      {
        name: recoveryCookieName(group),
        value: createRecoveryMarker(account.userId),
        options: recoveryCookieOptions(),
      },
    ]);
  }

  return redirectOutcome(safeNext, setCookies);
}

export { RECOVERY_MARKER_TTL_SECONDS, isRecoveryMarkerValid };
