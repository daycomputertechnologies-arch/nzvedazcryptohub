import { afterEach, describe, expect, it, vi } from "vitest";
import * as groups from "./groups";

describe("groups", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("exposes only general and mentee as valid groups", () => {
    expect(groups.AUTH_GROUPS).toEqual(["general", "mentee"]);
    expect(groups.parseAccountGroup("general")).toBe("general");
    expect(groups.parseAccountGroup("mentee")).toBe("mentee");
    expect(groups.parseAccountGroup("admin")).toBeNull();
    expect(groups.parseAccountGroup("")).toBeNull();
    expect(groups.parseAccountGroup(undefined)).toBeNull();
  });

  it("returns null for missing configuration and does not throw", () => {
    expect(groups.getAuthGroupConfig("general")).toBeNull();
    expect(groups.getConfiguredGroups()).toEqual({ general: null, mentee: null });
  });

  it("trims values and rejects empty values", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", " https://site.example ");
    vi.stubEnv("NEXT_PUBLIC_GENERAL_SUPABASE_URL", " https://general.example ");
    vi.stubEnv("NEXT_PUBLIC_GENERAL_SUPABASE_ANON_KEY", " general-key ");
    const config = groups.getAuthGroupConfig("general");
    expect(config?.url).toBe("https://general.example");
    expect(config?.anonKey).toBe("general-key");
  });

  it("rejects invalid URL protocols", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://site.example");
    vi.stubEnv("NEXT_PUBLIC_GENERAL_SUPABASE_URL", "ftp://general.example");
    vi.stubEnv("NEXT_PUBLIC_GENERAL_SUPABASE_ANON_KEY", "key");
    expect(groups.getAuthGroupConfig("general")).toBeNull();
  });

  it("rejects URLs with credentials", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://site.example");
    vi.stubEnv("NEXT_PUBLIC_GENERAL_SUPABASE_URL", "https://user:pass@general.example");
    vi.stubEnv("NEXT_PUBLIC_GENERAL_SUPABASE_ANON_KEY", "key");
    expect(groups.getAuthGroupConfig("general")).toBeNull();
  });

  it("rejects URLs with query or hash", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://site.example");
    vi.stubEnv("NEXT_PUBLIC_GENERAL_SUPABASE_URL", "https://general.example?x=1");
    vi.stubEnv("NEXT_PUBLIC_GENERAL_SUPABASE_ANON_KEY", "key");
    expect(groups.getAuthGroupConfig("general")).toBeNull();
    vi.stubEnv("NEXT_PUBLIC_GENERAL_SUPABASE_URL", "https://general.example#hash");
    expect(groups.getAuthGroupConfig("general")).toBeNull();
  });

  it("requires NEXT_PUBLIC_SITE_URL for every configured group", () => {
    vi.stubEnv("NEXT_PUBLIC_GENERAL_SUPABASE_URL", "https://general.example");
    vi.stubEnv("NEXT_PUBLIC_GENERAL_SUPABASE_ANON_KEY", "key");
    expect(groups.getAuthGroupConfig("general")).toBeNull();
  });

  it("resolveDefaultGroup treats missing or invalid values as general", () => {
    expect(groups.resolveDefaultGroup(undefined)).toBe("general");
    vi.stubEnv("NEXT_PUBLIC_GENERAL_SUPABASE_URL", "not-a-url");
    expect(groups.resolveDefaultGroup(undefined)).toBe("general");
  });

  it("defines exact auth cookie names", () => {
    expect(groups.AUTH_COOKIE_NAMES.general).toBe("nzvedaz-general-auth");
    expect(groups.AUTH_COOKIE_NAMES.mentee).toBe("nzvedaz-mentee-auth");
  });

  it("matches the base and names with a non-empty suffix only", () => {
    expect(groups.isAuthCookieName("nzvedaz-general-auth", "general")).toBe(true);
    expect(groups.isAuthCookieName("nzvedaz-general-auth.0", "general")).toBe(true);
    expect(groups.isAuthCookieName("nzvedaz-general-auth.10", "general")).toBe(true);
    expect(groups.isAuthCookieName("nzvedaz-general-auth.chunk", "general")).toBe(true);
    expect(groups.isAuthCookieName("nzvedaz-general-auth.01", "general")).toBe(true);
    expect(groups.isAuthCookieName("nzvedaz-general-auth.", "general")).toBe(false);
    expect(groups.isAuthCookieName("nzvedaz-general-auth0", "general")).toBe(false);
    expect(groups.isAuthCookieName("x.nzvedaz-general-auth", "general")).toBe(false);
    expect(groups.isAuthCookieName("nzvedaz-mentee-auth", "mentee")).toBe(true);
    expect(groups.isAuthCookieName("nzvedaz-mentee-auth", "general")).toBe(false);
  });

  it("returns exact recovery cookie names", () => {
    expect(groups.recoveryCookieName("general")).toBe("nzvedaz-recovery-general");
    expect(groups.recoveryCookieName("mentee")).toBe("nzvedaz-recovery-mentee");
  });
});
