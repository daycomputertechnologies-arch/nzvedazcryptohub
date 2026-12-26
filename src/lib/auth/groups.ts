export const AUTH_GROUPS = ["general", "mentee"] as const;

export type AccountGroup = (typeof AUTH_GROUPS)[number];

export type PublicAuthConfig = {
  group: AccountGroup;
  url: string;
  anonKey: string;
  siteUrl: string;
};

export const AUTH_COOKIE_NAMES: Record<AccountGroup, string> = {
  general: "nzvedaz-general-auth",
  mentee: "nzvedaz-mentee-auth",
};

export function parseAccountGroup(value: unknown): AccountGroup | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return (AUTH_GROUPS as readonly string[]).includes(trimmed)
    ? (trimmed as AccountGroup)
    : null;
}

export function resolveDefaultGroup(value: unknown): AccountGroup {
  return parseAccountGroup(value) ?? "general";
}

function isValidUrl(value: string): boolean {
  let parsed: URL;
  try {
    parsed = new URL(value);
  } catch {
    return false;
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return false;
  if (parsed.username || parsed.password) return false;
  if (parsed.search || parsed.hash) return false;
  return true;
}

function normalizeUrl(value: string): string {
  let href = new URL(value).href;
  while (href.endsWith("/")) href = href.slice(0, -1);
  return href;
}

function getSiteUrl(): string | null {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim() ?? "";
  if (raw === "" || !isValidUrl(raw)) return null;
  return normalizeUrl(raw);
}

export function getAuthGroupConfig(group: AccountGroup): PublicAuthConfig | null {
  let url = "";
  let anonKey = "";
  if (group === "general") {
    url = process.env.NEXT_PUBLIC_GENERAL_SUPABASE_URL?.trim() ?? "";
    anonKey = process.env.NEXT_PUBLIC_GENERAL_SUPABASE_ANON_KEY?.trim() ?? "";
  } else {
    url = process.env.NEXT_PUBLIC_MENTEE_SUPABASE_URL?.trim() ?? "";
    anonKey = process.env.NEXT_PUBLIC_MENTEE_SUPABASE_ANON_KEY?.trim() ?? "";
  }
  if (url === "" || anonKey === "" || !isValidUrl(url)) return null;
  const siteUrl = getSiteUrl();
  if (siteUrl === null) return null;
  return { group, url: normalizeUrl(url), anonKey, siteUrl };
}

export function getConfiguredGroups(): Record<AccountGroup, PublicAuthConfig | null> {
  return {
    general: getAuthGroupConfig("general"),
    mentee: getAuthGroupConfig("mentee"),
  };
}

export function isAuthConfigured(group: AccountGroup): boolean {
  return getAuthGroupConfig(group) !== null;
}

export function isAuthCookieName(name: string, group: AccountGroup): boolean {
  const base = AUTH_COOKIE_NAMES[group];
  if (name === base) return true;
  if (name.startsWith(`${base}.`) && name.length > base.length + 1) return true;
  return false;
}

export function recoveryCookieName(group: AccountGroup): string {
  return group === "general" ? "nzvedaz-recovery-general" : "nzvedaz-recovery-mentee";
}
