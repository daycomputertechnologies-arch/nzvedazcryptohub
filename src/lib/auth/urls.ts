import type { AccountGroup } from "./groups";
import type { AuthActionCode } from "./action-state";

const BASE_ORIGIN = "https://nzvedaz.invalid";

export function resolveSafeNextPath(value: unknown): string {
  if (typeof value !== "string") return "/dashboard";
  const trimmed = value.trim();
  if (trimmed === "" || trimmed.length > 2048) return "/dashboard";
  if (/[\u0000-\u001f\u007f]/.test(trimmed)) return "/dashboard";
  let resolved: URL;
  try {
    resolved = new URL(trimmed, BASE_ORIGIN);
  } catch {
    return "/dashboard";
  }
  if (resolved.origin !== BASE_ORIGIN) return "/dashboard";
  if (!resolved.pathname.startsWith("/")) return "/dashboard";
  return `${resolved.pathname}${resolved.search}${resolved.hash}`;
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
  return `/auth/callback?${params.toString()}`;
}

export function buildAuthPageHref(
  path: "/login" | "/register" | "/forgot-password" | "/reset-password",
  options?: { group?: AccountGroup; next?: string; error?: AuthActionCode; reset?: "success" },
): string {
  const params = new URLSearchParams();
  if (options?.group) params.set("group", options.group);
  if (options?.next) params.set("next", options.next);
  if (options?.error) params.set("error", options.error);
  if (options?.reset) params.set("reset", options.reset);
  const query = params.toString();
  return query ? `${path}?${query}` : path;
}
