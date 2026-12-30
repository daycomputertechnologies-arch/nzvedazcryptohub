import { beforeEach, describe, expect, it, vi } from "vitest";
import { handleAuthCallback, type AuthCallbackDeps, type CallbackCookie } from "./callback";
import { isRecoveryMarkerValid } from "./recovery";
import type { VerifiedAccount } from "./session";

function verified(overrides: Partial<VerifiedAccount> = {}): VerifiedAccount {
  return {
    group: "general",
    userId: "user-1",
    email: "ada@example.com",
    fullName: "Ada Lovelace",
    marketingOptIn: false,
    welcomeEmailSentAt: null,
    ...overrides,
  };
}

function makeDeps(writes: CallbackCookie[] = []): {
  deps: AuthCallbackDeps;
  signOutGroup: ReturnType<typeof vi.fn>;
  clearAuthCookies: ReturnType<typeof vi.fn>;
  collectCookieWrites: ReturnType<typeof vi.fn>;
} {
  const signOutGroup = vi.fn();
  const clearAuthCookies = vi.fn();
  const collectCookieWrites = vi.fn(() => writes);
  return {
    deps: {
      authCookieNames: {
        general: { base: "nzvedaz-general-auth", chunks: ["nzvedaz-general-auth.0"] },
        mentee: { base: "nzvedaz-mentee-auth", chunks: ["nzvedaz-mentee-auth.0"] },
      },
      collectCookieWrites,
      clearAuthCookies,
      signOutGroup,
    },
    signOutGroup,
    clearAuthCookies,
    collectCookieWrites,
  };
}

function input(overrides: Partial<Parameters<typeof handleAuthCallback>[0]> = {}) {
  return {
    code: "code-1",
    group: "general",
    next: "/dashboard",
    exchangeCode: vi.fn(async () => ({ error: null })),
    loadUser: vi.fn(async () => verified()),
    sendWelcome: vi.fn(async () => undefined),
    deps: makeDeps().deps,
    ...overrides,
  };
}

describe("handleAuthCallback", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("redirects missing code to group-safe login with callback-failed", async () => {
    const args = input({ code: null, group: "mentee" });
    const outcome = await handleAuthCallback(args);
    expect(outcome).toEqual({
      kind: "redirect",
      location: "/login?group=mentee&error=callback-failed",
      setCookies: [],
      clearedCookieNames: [],
    });
    expect(args.exchangeCode).not.toHaveBeenCalled();
  });

  it("defaults a missing group to General", async () => {
    const args = input({ group: null });
    const outcome = await handleAuthCallback(args);
    expect(outcome).toMatchObject({ kind: "redirect", location: "/dashboard" });
  });

  it("rejects an invalid explicit group", async () => {
    const args = input({ group: "admin" });
    const outcome = await handleAuthCallback(args);
    expect(outcome).toEqual({
      kind: "redirect",
      location: "/login?group=general&error=invalid-group",
      setCookies: [],
      clearedCookieNames: [],
    });
    expect(args.exchangeCode).not.toHaveBeenCalled();
  });

  it("hides provider details when code exchange fails", async () => {
    const args = input({
      exchangeCode: vi.fn(async () => ({ error: { message: "sensitive token error" } })),
    });
    const outcome = await handleAuthCallback(args);
    expect(outcome).toEqual({
      kind: "redirect",
      location: "/login?group=general&error=callback-failed",
      setCookies: [],
      clearedCookieNames: [],
    });
    expect(JSON.stringify(outcome)).not.toContain("sensitive token error");
    expect(args.loadUser).not.toHaveBeenCalled();
  });

  it("treats an exchange exception as callback failure", async () => {
    const args = input({
      exchangeCode: vi.fn(async () => {
        throw new Error("network down");
      }),
    });
    const outcome = await handleAuthCallback(args);
    expect(outcome).toMatchObject({ location: "/login?group=general&error=callback-failed" });
  });

  it("discards session writes and clears only the selected group for an unverified user", async () => {
    const writes: CallbackCookie[] = [
      { name: "nzvedaz-mentee-auth", value: "mentee-session" },
      { name: "nzvedaz-general-auth", value: "general-session" },
    ];
    const ctx = makeDeps(writes);
    const args = input({
      group: "mentee",
      next: "/reset-password",
      loadUser: vi.fn(async () => null),
      deps: ctx.deps,
    });
    const outcome = await handleAuthCallback(args);

    expect(outcome).toEqual({
      kind: "redirect",
      location: "/login?group=mentee&next=%2Freset-password&error=email-unverified",
      setCookies: [],
      clearedCookieNames: ["nzvedaz-mentee-auth", "nzvedaz-mentee-auth.0"],
    });
    expect(ctx.signOutGroup).toHaveBeenCalledWith("mentee");
    expect(ctx.clearAuthCookies).toHaveBeenCalledWith("mentee");
    expect(outcome.kind === "redirect" ? outcome.setCookies : []).toEqual([]);
    expect(JSON.stringify(outcome)).not.toContain("nzvedaz-general-auth");
    expect(args.sendWelcome).not.toHaveBeenCalled();
  });

  it("redirects a safe non-reset next to that path after verified completion", async () => {
    const args = input({ next: "/learn/bitcoin?step=2" });
    const outcome = await handleAuthCallback(args);
    expect(outcome).toMatchObject({
      kind: "redirect",
      location: "/learn/bitcoin?step=2",
      setCookies: [],
      clearedCookieNames: [],
    });
    expect(args.sendWelcome).toHaveBeenCalledTimes(1);
    expect(args.sendWelcome).toHaveBeenCalledWith(verified());
  });

  it("falls back to /dashboard for external or malformed next values", async () => {
    for (const next of ["https://evil.test", "//evil.test", "/%2F%2Fevil.test", "not-a-path"]) {
      const outcome = await handleAuthCallback(input({ next }));
      expect(outcome, next).toMatchObject({ kind: "redirect", location: "/dashboard" });
    }
  });

  it("redirects reset-password next to the group reset page and sets only that group's marker", async () => {
    const writes: CallbackCookie[] = [
      { name: "nzvedaz-general-auth", value: "fresh-general", options: { path: "/", maxAge: 3600 } },
      { name: "nzvedaz-mentee-auth", value: "fresh-mentee", options: { path: "/", maxAge: 3600 } },
    ];
    const args = input({
      group: "general",
      next: "/reset-password?group=general",
      deps: makeDeps(writes).deps,
    });
    const outcome = await handleAuthCallback(args);
    expect(outcome.kind).toBe("redirect");
    if (outcome.kind !== "redirect") return;
    expect(outcome.location).toBe("/reset-password?group=general");
    expect(outcome.clearedCookieNames).toEqual([]);
    expect(outcome.setCookies.map((cookie) => cookie.name)).toEqual([
      "nzvedaz-general-auth",
      "nzvedaz-recovery-general",
    ]);
    const markerCookie = outcome.setCookies.find((cookie) => cookie.name === "nzvedaz-recovery-general");
    expect(markerCookie?.value).toMatch(/^user-1:[0-9]+$/);
    expect(isRecoveryMarkerValid(markerCookie?.value, "user-1")).toBe(true);
    expect(markerCookie?.options).toMatchObject({
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 900,
    });
  });

  it("does not set a reset marker for an unverified user", async () => {
    const outcome = await handleAuthCallback(
      input({ next: "/reset-password", loadUser: vi.fn(async () => null) }),
    );
    expect(outcome.kind).toBe("redirect");
    if (outcome.kind !== "redirect") return;
    expect(outcome.location).toContain("error=email-unverified");
    expect(outcome.setCookies).toEqual([]);
  });

  it("never changes the redirect when welcome delivery fails", async () => {
    const args = input({
      next: "/learn",
      sendWelcome: vi.fn(async () => {
        throw new Error("email provider failed");
      }),
    });
    const outcome = await handleAuthCallback(args);
    expect(outcome).toMatchObject({ kind: "redirect", location: "/learn" });
  });

  it("filters collected cookie writes to the selected group", async () => {
    const writes: CallbackCookie[] = [
      { name: "nzvedaz-general-auth", value: "general-base" },
      { name: "nzvedaz-general-auth.0", value: "general-chunk" },
      { name: "nzvedaz-general-auth.9", value: "general-extra-chunk" },
      { name: "nzvedaz-mentee-auth", value: "mentee-base" },
      { name: "nzvedaz-mentee-auth.0", value: "mentee-chunk" },
      { name: "theme", value: "dark" },
    ];
    const ctx = makeDeps(writes);
    const outcome = await handleAuthCallback(input({ group: "general", deps: ctx.deps }));
    expect(outcome.kind === "redirect" ? outcome.setCookies : []).toEqual(writes.slice(0, 3));
    expect(outcome.kind === "redirect" ? outcome.clearedCookieNames : ["bad"]).toEqual([]);
    expect(ctx.collectCookieWrites).toHaveBeenCalledTimes(1);
  });
});
