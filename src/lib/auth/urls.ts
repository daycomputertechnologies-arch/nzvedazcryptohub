import type { AccountGroup } from "./groups";
import type { AuthActionCode } from "./action-state";
import { getAuthActionMessage } from "./action-state";

const BASE_ORIGIN = "https://nzvedaz.invalid";

function normalizeSafeNextPath(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (trimmed === "" || trimmed.length > 2048) return null;
  if (/[\u0000-\u001f\u007f]/.test(trimmed)) return null;
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.startsWith("/\\")) return null;
  if (/%(?![0-9a-fA-F]{2})/.test(trimmed)) return null;
  const pathnamePart = trimmed.split(/[?#]/, 1)[0] ?? "";
  if (/%2f|%5c/i.test(pathnamePart)) return null;
  let resolved: URL;
  try {
    resolved = new URL(trimmed, BASE_ORIGIN);
  } catch {
    return null;
  }
  if (resolved.origin !== BASE_ORIGIN) return null;
  if (!resolved.pathname.startsWith("/") || resolved.pathname.startsWith("//")) return null;
  return `${resolved.pathname}${resolved.search}${resolved.hash}`;
}

export function resolveSafeNextPath(value: unknown): string {
  return normalizeSafeNextPath(value) ?? "/dashboard";
}

export function buildSiteUrl(siteUrl: string, path: string): string {
  const base = siteUrl.trim().replace(/\/+$/, "");
  const suffix = path.startsWith("/") ? path : `/${path}`;
  return `${base}${suffix}`;
}

export function buildCallbackUrl(
  siteUrl: string,
  group: AccountGroup,
  next?: string,
): string {
  const safeNext = resolveSafeNextPath(next ?? "/dashboard");
  const params = new URLSearchParams();
  params.set("group", group);
  params.set("next", safeNext);
  return `${buildSiteUrl(siteUrl, "/auth/callback")}?${params.toString()}`;
}

export function buildAuthPageHref(
  path: "/login" | "/register" | "/forgot-password" | "/reset-password",
  options?: { group?: AccountGroup; next?: string; error?: AuthActionCode; reset?: "success" },
): string {
  const params = new URLSearchParams();
  if (options?.group) params.set("group", options.group);
  if (options?.next !== undefined) {
    const safeNext = normalizeSafeNextPath(options.next);
    if (safeNext !== null) params.set("next", safeNext);
  }
  if (options?.error && getAuthActionMessage(options.error)) params.set("error", options.error);
  if (options?.reset) params.set("reset", options.reset);
  const query = params.toString();
  return query ? `${path}?${query}` : path;
}
