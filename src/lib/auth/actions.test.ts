import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AccountGroup } from "./groups";
import { createRecoveryMarker } from "./recovery";
import type { AccountSessions, VerifiedAccount } from "./session";
import type { AuthActionState, MarketingActionState } from "./action-state";

const mocks = vi.hoisted(() => ({
  revalidatePath: vi.fn(),
  redirect: vi.fn((url: string) => {
    const error = new Error(`NEXT_REDIRECT:${url}`) as Error & { digest?: string };
    error.digest = "NEXT_REDIRECT";
    throw error;
  }),
  getAuthGroupConfig: vi.fn(),
  createServerSupabaseClient: vi.fn(),
  loadAccountSessions: vi.fn(),
  getVerifiedAccount: vi.fn(),
  sendWelcomeEmailIfNeeded: vi.fn(),
  cookies: vi.fn(),
}));

vi.mock("next/cache", () => ({ revalidatePath: mocks.revalidatePath }));
vi.mock("next/navigation", () => ({ redirect: mocks.redirect }));
vi.mock("next/headers", () => ({ cookies: mocks.cookies }));
vi.mock("./groups", async () => {
  const actual = await vi.importActual<typeof import("./groups")>("./groups");
  return { ...actual, getAuthGroupConfig: mocks.getAuthGroupConfig };
});
vi.mock("./server", () => ({ createServerSupabaseClient: mocks.createServerSupabaseClient }));
vi.mock("./session", () => ({
  loadAccountSessions: mocks.loadAccountSessions,
  getVerifiedAccount: mocks.getVerifiedAccount,
}));
vi.mock("@/lib/email/resend", () => ({ sendWelcomeEmailIfNeeded: mocks.sendWelcomeEmailIfNeeded }));

import {
  loginAction,
  logoutAction,
  registerAction,
  requestPasswordResetAction,
  updateMarketingPreferenceAction,
  updatePasswordAction,
} from "./actions";

function fd(entries: Record<string, string>) {
  const form = new FormData();
  for (const [key, value] of Object.entries(entries)) form.set(key, value);
  return form;
}

const configs: Record<AccountGroup, { group: AccountGroup; url: string; anonKey: string; siteUrl: string }> = {
  general: {
    group: "general",
    url: "https://general.supabase.test",
    anonKey: "general-anon",
    siteUrl: "https://nzvedaz.test",
  },
  mentee: {
    group: "mentee",
    url: "https://mentee.supabase.test",
    anonKey: "mentee-anon",
    siteUrl: "https://nzvedaz.test",
  },
};

function account(group: AccountGroup = "mentee", overrides: Partial<VerifiedAccount> = {}): VerifiedAccount {
  return {
    group,
    userId: `${group}-user`,
    email: `${group}@example.com`,
    fullName: "Ada Lovelace",
    marketingOptIn: false,
    welcomeEmailSentAt: null,
    ...overrides,
  };
}

function makeSupabase() {
  type SignUpInput = {
    email: string;
    password: string;
    options: { emailRedirectTo: string; data: Record<string, unknown> };
  };
  return {
    auth: {
      signInWithPassword: vi.fn(async (): Promise<{ error: unknown }> => ({ error: null })),
      signInWithOtp: vi.fn(async (): Promise<{ error: unknown }> => ({ error: null })),
      resend: vi.fn(async (): Promise<{ error: unknown }> => ({ error: null })),
      signUp: vi.fn(async (_input: SignUpInput): Promise<{ error: unknown }> => ({ error: null })),
      resetPasswordForEmail: vi.fn(async (): Promise<{ error: unknown }> => ({ error: null })),
      updateUser: vi.fn(async (): Promise<{ error: unknown }> => ({ error: null })),
      signOut: vi.fn(async (): Promise<{ error: unknown }> => ({ error: null })),
    },
    rpc: vi.fn(async (): Promise<{ data: unknown; error: unknown }> => ({ data: null, error: null })),
  };
}

function makeJar(initial: Record<string, string> = {}) {
  const store = new Map(Object.entries(initial));
  return {
    store,
    jar: {
      get: vi.fn((name: string) => {
        const value = store.get(name);
        return value === undefined ? undefined : { name, value };
      }),
      getAll: vi.fn(() => [...store.entries()].map(([name, value]) => ({ name, value }))),
      set: vi.fn((name: string, value: string) => {
        if (value === "") store.delete(name);
        else store.set(name, value);
      }),
      delete: vi.fn((name: string) => {
        store.delete(name);
      }),
    },
  };
}

const idle: AuthActionState = { status: "idle", group: "general", next: "/dashboard" };
const idleMarketing: MarketingActionState = { status: "idle" };

beforeEach(() => {
  vi.clearAllMocks();
  mocks.getAuthGroupConfig.mockImplementation((group: AccountGroup) => configs[group] ?? null);
  mocks.cookies.mockResolvedValue(makeJar().jar);
  mocks.createServerSupabaseClient.mockResolvedValue(makeSupabase());
  mocks.getVerifiedAccount.mockResolvedValue(account("mentee"));
  mocks.loadAccountSessions.mockResolvedValue({ general: null, mentee: null } satisfies AccountSessions);
  mocks.sendWelcomeEmailIfNeeded.mockResolvedValue("sent");
});

describe("registerAction", () => {
  it("returns field errors without calling Supabase for invalid fields", async () => {
    const result = await registerAction(
      idle,
      fd({
        group: "general",
        next: "/dashboard",
        email: "bad",
        fullName: "A",
        password: "short",
        confirmPassword: "different",
      }),
    );
    expect(result.status).toBe("error");
    expect(result.code).toBe("invalid-input");
    expect(result.fieldErrors).toMatchObject({
      email: expect.any(String),
      fullName: expect.any(String),
      password: expect.any(String),
      confirmPassword: expect.any(String),
    });
    expect(mocks.createServerSupabaseClient).not.toHaveBeenCalled();
  });

  it("uses the selected group and sends General metadata with callback URL", async () => {
    const supabase = makeSupabase();
    mocks.createServerSupabaseClient.mockResolvedValue(supabase);

    const result = await registerAction(
      idle,
      fd({
        group: "general",
        next: "/learn?step=2",
        email: "  ADA@Example.COM ",
        fullName: "  Ada   Lovelace ",
        password: "secret123",
        confirmPassword: "secret123",
        marketingOptIn: "true",
      }),
    );

    expect(mocks.createServerSupabaseClient).toHaveBeenCalledWith("general");
    expect(supabase.auth.signUp).toHaveBeenCalledWith({
      email: "ada@example.com",
      password: "secret123",
      options: {
        emailRedirectTo:
          "https://nzvedaz.test/auth/callback?group=general&next=%2Flearn%3Fstep%3D2",
        data: {
          full_name: "Ada Lovelace",
          account_group: "general",
          marketing_opt_in: true,
        },
      },
    });
    expect(result.status).toBe("success");
    expect(result.code).toBe("check-email");
    expect(mocks.redirect).not.toHaveBeenCalled();
  });

  it("omits marketing fields from Mentee signup metadata", async () => {
    const supabase = makeSupabase();
    mocks.createServerSupabaseClient.mockResolvedValue(supabase);

    const result = await registerAction(
      idle,
      fd({
        group: "mentee",
        next: "/dashboard",
        email: "mentee@example.com",
        fullName: "Mentee Person",
        password: "secret123",
        confirmPassword: "secret123",
        marketingOptIn: "true",
      }),
    );

    expect(mocks.createServerSupabaseClient).toHaveBeenCalledWith("mentee");
    const signUpCall = supabase.auth.signUp.mock.calls[0]?.[0];
    expect(signUpCall).toBeDefined();
    if (!signUpCall) return;
    expect(signUpCall.options.emailRedirectTo).toBe(
      "https://nzvedaz.test/auth/callback?group=mentee&next=%2Fdashboard",
    );
    expect(signUpCall.options.data).toEqual({
      full_name: "Mentee Person",
      account_group: "mentee",
    });
    expect(signUpCall.options.data).not.toHaveProperty("marketing_opt_in");
    expect(result.code).toBe("check-email");
  });

  it("maps every Mentee signup failure to the generic copy without provider text", async () => {
    const supabase = makeSupabase();
    supabase.auth.signUp.mockResolvedValue({
      error: { message: "MENTEE_SIGNUP_NOT_ELIGIBLE sensitive detail" },
    });
    mocks.createServerSupabaseClient.mockResolvedValue(supabase);

    const result = await registerAction(
      idle,
      fd({
        group: "mentee",
        next: "/dashboard",
        email: "mentee@example.com",
        fullName: "Mentee Person",
        password: "secret123",
        confirmPassword: "secret123",
      }),
    );

    expect(result.status).toBe("error");
    expect(result.message).toBe(
      "We could not create that account. Check your entry details, or create a General account.",
    );
    expect(result.message).not.toContain("MENTEE_SIGNUP_NOT_ELIGIBLE");
  });

  it("uses the neutral check-email response for a General existing-user response", async () => {
    const supabase = makeSupabase();
    supabase.auth.signUp.mockResolvedValue({ error: { message: "User already registered" } });
    mocks.createServerSupabaseClient.mockResolvedValue(supabase);

    const result = await registerAction(
      idle,
      fd({
        group: "general",
        next: "/dashboard",
        email: "general@example.com",
        fullName: "General Person",
        password: "secret123",
        confirmPassword: "secret123",
      }),
    );

    expect(result.status).toBe("success");
    expect(result.code).toBe("check-email");
    expect(result.message).toBe("Check your email to verify your account.");
  });

  it("falls back to the dashboard for an external next and rejects an unknown group", async () => {
    const supabase = makeSupabase();
    mocks.createServerSupabaseClient.mockResolvedValue(supabase);

    await registerAction(
      idle,
      fd({
        group: "general",
        next: "https://evil.test",
        email: "general@example.com",
        fullName: "General Person",
        password: "secret123",
        confirmPassword: "secret123",
      }),
    );
    const signUpCall = supabase.auth.signUp.mock.calls[0]?.[0];
    expect(signUpCall).toBeDefined();
    if (!signUpCall) return;
    expect(signUpCall.options.emailRedirectTo).toContain("next=%2Fdashboard");

    mocks.createServerSupabaseClient.mockClear();
    const badGroup = await registerAction(
      idle,
      fd({
        group: "admin",
        email: "general@example.com",
        fullName: "General Person",
        password: "secret123",
        confirmPassword: "secret123",
      }),
    );
    expect(badGroup.code).toBe("invalid-group");
    expect(mocks.createServerSupabaseClient).not.toHaveBeenCalled();
  });

  it("returns unavailable without creating a client when the group is not configured", async () => {
    mocks.getAuthGroupConfig.mockReturnValue(null);
    const result = await registerAction(
      idle,
      fd({
        group: "general",
        email: "general@example.com",
        fullName: "General Person",
        password: "secret123",
        confirmPassword: "secret123",
      }),
    );
    expect(result.code).toBe("unavailable");
    expect(mocks.createServerSupabaseClient).not.toHaveBeenCalled();
  });
});

describe("loginAction", () => {
  it("returns invalid-input for missing email or password without calling Supabase", async () => {
    const missingEmail = await loginAction(
      idle,
      fd({ group: "mentee", email: "", password: "secret123", intent: "password" }),
    );
    expect(missingEmail.code).toBe("invalid-input");
    expect(missingEmail.fieldErrors?.email).toBeTruthy();

    const missingPassword = await loginAction(
      idle,
      fd({ group: "mentee", email: "a@b.co", intent: "password" }),
    );
    expect(missingPassword.code).toBe("invalid-input");
    expect(missingPassword.fieldErrors?.password).toBeTruthy();

    const badIntent = await loginAction(
      idle,
      fd({ group: "mentee", email: "a@b.co", intent: "other" }),
    );
    expect(badIntent.code).toBe("invalid-input");
    expect(mocks.createServerSupabaseClient).not.toHaveBeenCalled();
  });

  it("signs in with the selected group and redirects to a safe next after welcome delivery", async () => {
    const supabase = makeSupabase();
    mocks.createServerSupabaseClient.mockResolvedValue(supabase);
    const verified = account("mentee");
    mocks.getVerifiedAccount.mockResolvedValue(verified);

    await expect(
      loginAction(
        idle,
        fd({
          group: "mentee",
          next: "/learn/bitcoin",
          email: "  ADA@Example.COM ",
          password: "secret123",
          intent: "password",
        }),
      ),
    ).rejects.toThrow("NEXT_REDIRECT:/learn/bitcoin");

    expect(mocks.createServerSupabaseClient).toHaveBeenCalledWith("mentee");
    expect(supabase.auth.signInWithPassword).toHaveBeenCalledWith({
      email: "ada@example.com",
      password: "secret123",
    });
    expect(mocks.sendWelcomeEmailIfNeeded).toHaveBeenCalledWith(verified, supabase);
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/", "layout");
    expect(mocks.redirect).toHaveBeenCalledWith("/learn/bitcoin");
  });

  it("keeps login working when best-effort welcome delivery fails", async () => {
    mocks.sendWelcomeEmailIfNeeded.mockRejectedValue(new Error("provider down"));
    await expect(
      loginAction(
        idle,
        fd({ group: "mentee", next: "/learn", email: "ada@example.com", password: "secret123" }),
      ),
    ).rejects.toThrow("NEXT_REDIRECT:/learn");
  });

  it("signs out locally and returns verification guidance for an unverified password login", async () => {
    const supabase = makeSupabase();
    supabase.auth.signInWithPassword.mockResolvedValue({ error: { code: "email_not_confirmed" } });
    mocks.createServerSupabaseClient.mockResolvedValue(supabase);

    const result = await loginAction(
      idle,
      fd({ group: "mentee", next: "/dashboard", email: "ada@example.com", password: "secret123" }),
    );

    expect(result.status).toBe("error");
    expect(result.code).toBe("email-unverified");
    expect(supabase.auth.signOut).toHaveBeenCalledWith({ scope: "local" });
    expect(mocks.redirect).not.toHaveBeenCalled();
  });

  it("signs out locally when no verified account can be loaded after password sign-in", async () => {
    const supabase = makeSupabase();
    mocks.createServerSupabaseClient.mockResolvedValue(supabase);
    mocks.getVerifiedAccount.mockResolvedValue(null);

    const result = await loginAction(
      idle,
      fd({ group: "general", next: "/dashboard", email: "ada@example.com", password: "secret123" }),
    );

    expect(result.code).toBe("email-unverified");
    expect(supabase.auth.signOut).toHaveBeenCalledWith({ scope: "local" });
    expect(mocks.sendWelcomeEmailIfNeeded).not.toHaveBeenCalled();
  });

  it("uses the generic invalid-credentials copy for failed password login", async () => {
    const supabase = makeSupabase();
    supabase.auth.signInWithPassword.mockResolvedValue({
      error: { message: "Invalid login credentials for ada@example.com" },
    });
    mocks.createServerSupabaseClient.mockResolvedValue(supabase);

    const result = await loginAction(
      idle,
      fd({ group: "mentee", next: "/dashboard", email: "ada@example.com", password: "secret123" }),
    );

    expect(result.code).toBe("invalid-credentials");
    expect(result.message).toBe(
      "We could not log you in. Check your email and password. You can also request a magic link or reset your password.",
    );
    expect(result.message).not.toContain("ada@example.com");
  });

  it("never redirects to reset-password or external next values after password login", async () => {
    for (const next of ["/reset-password", "/reset-password?group=mentee", "https://evil.test", "//evil.test"]) {
      mocks.redirect.mockClear();
      await expect(
        loginAction(
          idle,
          fd({ group: "mentee", next, email: "ada@example.com", password: "secret123" }),
        ),
      ).rejects.toThrow("NEXT_REDIRECT:/dashboard");
      expect(mocks.redirect).toHaveBeenCalledWith("/dashboard");
    }
  });

  it("sends a magic link only to existing accounts using the correct callback URL", async () => {
    const supabase = makeSupabase();
    mocks.createServerSupabaseClient.mockResolvedValue(supabase);

    const result = await loginAction(
      idle,
      fd({ group: "mentee", next: "/learn", email: "ADA@example.com", intent: "magic-link" }),
    );

    expect(result.status).toBe("success");
    expect(result.code).toBe("magic-link-sent");
    expect(result.message).toBe("If that account exists, a magic link is on its way.");
    expect(supabase.auth.signInWithOtp).toHaveBeenCalledWith({
      email: "ada@example.com",
      options: {
        shouldCreateUser: false,
        emailRedirectTo:
          "https://nzvedaz.test/auth/callback?group=mentee&next=%2Flearn",
      },
    });
  });

  it("returns the same neutral magic-link response for an unrecognized account", async () => {
    const supabase = makeSupabase();
    supabase.auth.signInWithOtp.mockResolvedValue({ error: { code: "user_not_found" } });
    mocks.createServerSupabaseClient.mockResolvedValue(supabase);

    const result = await loginAction(
      idle,
      fd({ group: "general", next: "/dashboard", email: "missing@example.com", intent: "magic-link" }),
    );

    expect(result.status).toBe("success");
    expect(result.code).toBe("magic-link-sent");
  });

  it("returns a generic error without provider text when sending a magic link fails", async () => {
    const supabase = makeSupabase();
    supabase.auth.signInWithOtp.mockResolvedValue({
      error: { message: "SMTP provider exploded for ada@example.com" },
    });
    mocks.createServerSupabaseClient.mockResolvedValue(supabase);

    const result = await loginAction(
      idle,
      fd({ group: "general", next: "/dashboard", email: "ada@example.com", intent: "magic-link" }),
    );

    expect(result.status).toBe("error");
    expect(result.message).toBe("We could not send that email right now. Please try again shortly.");
    expect(result.message).not.toContain("SMTP");
    expect(result.message).not.toContain("ada@example.com");
  });

  it("resends verification with signup type and neutral copy", async () => {
    const supabase = makeSupabase();
    mocks.createServerSupabaseClient.mockResolvedValue(supabase);

    const result = await loginAction(
      idle,
      fd({ group: "general", next: "/dashboard", email: "ada@example.com", intent: "resend-verification" }),
    );

    expect(result.status).toBe("success");
    expect(result.code).toBe("verification-email-sent");
    expect(result.message).toBe(
      "If that account needs verification, a new verification link is on its way.",
    );
    expect(supabase.auth.resend).toHaveBeenCalledWith({
      type: "signup",
      email: "ada@example.com",
      options: {
        emailRedirectTo:
          "https://nzvedaz.test/auth/callback?group=general&next=%2Fdashboard",
      },
    });
  });

  it("keeps the resend-verification response neutral for unknown or already-confirmed accounts", async () => {
    for (const error of [{ message: "User not found" }, { message: "Email already confirmed" }]) {
      const supabase = makeSupabase();
      supabase.auth.resend.mockResolvedValue({ error });
      mocks.createServerSupabaseClient.mockResolvedValue(supabase);

      const result = await loginAction(
        idle,
        fd({ group: "general", next: "/dashboard", email: "ada@example.com", intent: "resend-verification" }),
      );
      expect(result.status).toBe("success");
      expect(result.code).toBe("verification-email-sent");
    }
  });

  it("returns a generic error for resend-verification provider failures", async () => {
    const supabase = makeSupabase();
    supabase.auth.resend.mockRejectedValue(new Error("provider secret"));
    mocks.createServerSupabaseClient.mockResolvedValue(supabase);

    const result = await loginAction(
      idle,
      fd({ group: "general", next: "/dashboard", email: "ada@example.com", intent: "resend-verification" }),
    );

    expect(result.status).toBe("error");
    expect(result.message).not.toContain("provider secret");
  });
});

describe("requestPasswordResetAction", () => {
  it("sends a reset email through the callback with reset next and selected group", async () => {
    const supabase = makeSupabase();
    mocks.createServerSupabaseClient.mockResolvedValue(supabase);

    const result = await requestPasswordResetAction(
      idle,
      fd({ group: "mentee", next: "/dashboard", email: "  ADA@Example.COM " }),
    );

    expect(supabase.auth.resetPasswordForEmail).toHaveBeenCalledWith("ada@example.com", {
      redirectTo:
        "https://nzvedaz.test/auth/callback?group=mentee&next=%2Freset-password%3Fgroup%3Dmentee",
    });
    expect(result.status).toBe("success");
    expect(result.code).toBe("reset-email-sent");
    expect(result.message).toBe("If that account exists, a reset link is on its way.");
  });

  it("returns the same neutral response for an unrecognized email", async () => {
    const supabase = makeSupabase();
    supabase.auth.resetPasswordForEmail.mockResolvedValue({ error: { code: "user_not_found" } });
    mocks.createServerSupabaseClient.mockResolvedValue(supabase);

    const result = await requestPasswordResetAction(
      idle,
      fd({ group: "general", next: "/dashboard", email: "missing@example.com" }),
    );

    expect(result.status).toBe("success");
    expect(result.code).toBe("reset-email-sent");
  });

  it("returns a generic error when the provider fails", async () => {
    const supabase = makeSupabase();
    supabase.auth.resetPasswordForEmail.mockResolvedValue({
      error: { message: "provider secret detail" },
    });
    mocks.createServerSupabaseClient.mockResolvedValue(supabase);

    const result = await requestPasswordResetAction(
      idle,
      fd({ group: "general", next: "/dashboard", email: "ada@example.com" }),
    );

    expect(result.status).toBe("error");
    expect(result.message).not.toContain("provider secret");
  });

  it("validates email before calling Supabase", async () => {
    const result = await requestPasswordResetAction(
      idle,
      fd({ group: "general", next: "/dashboard", email: "not-an-email" }),
    );
    expect(result.code).toBe("invalid-input");
    expect(result.fieldErrors?.email).toBeTruthy();
    expect(mocks.createServerSupabaseClient).not.toHaveBeenCalled();
  });
});

describe("updatePasswordAction", () => {
  it("validates matching password fields before reading the session or updating", async () => {
    const result = await updatePasswordAction(
      idle,
      fd({ group: "mentee", password: "short", confirmPassword: "different" }),
    );
    expect(result.code).toBe("invalid-input");
    expect(result.fieldErrors?.password).toBeTruthy();
    expect(result.fieldErrors?.confirmPassword).toBeTruthy();
    expect(mocks.createServerSupabaseClient).not.toHaveBeenCalled();
  });

  it("rejects missing, expired, malformed, or other-user recovery markers without signing out", async () => {
    const verified = account("mentee", { userId: "user-1" });
    mocks.getVerifiedAccount.mockResolvedValue(verified);
    const valid = createRecoveryMarker("user-1");
    const now = Date.now();
    const expired = `user-1:${now - 1}`;
    const future = `user-1:${now + 2_000_000}`;
    const wrongUser = createRecoveryMarker("user-2");

    for (const marker of [undefined, "", "malformed", expired, future, wrongUser]) {
      const supabase = makeSupabase();
      mocks.createServerSupabaseClient.mockResolvedValue(supabase);
      const { jar } = makeJar(
        marker === undefined ? {} : { "nzvedaz-recovery-mentee": marker },
      );
      mocks.cookies.mockResolvedValue(jar);

      const result = await updatePasswordAction(
        idle,
        fd({
          group: "mentee",
          password: "newsecret123",
          confirmPassword: "newsecret123",
        }),
      );

      expect(result.code).toBe("invalid-recovery");
      expect(supabase.auth.updateUser).not.toHaveBeenCalled();
      expect(supabase.auth.signOut).not.toHaveBeenCalled();
    }
    expect(valid).toBeTruthy();
  });

  it("returns invalid-recovery when no verified session exists", async () => {
    mocks.getVerifiedAccount.mockResolvedValue(null);
    const result = await updatePasswordAction(
      idle,
      fd({ group: "mentee", password: "newsecret123", confirmPassword: "newsecret123" }),
    );
    expect(result.code).toBe("invalid-recovery");
    expect(mocks.createServerSupabaseClient).toHaveBeenCalledWith("mentee");
  });

  it("updates the password, clears only that group's cookies and marker, and redirects to login", async () => {
    const verified = account("mentee", { userId: "mentee-user" });
    mocks.getVerifiedAccount.mockResolvedValue(verified);
    const supabase = makeSupabase();
    mocks.createServerSupabaseClient.mockResolvedValue(supabase);
    const { jar, store } = makeJar({
      "nzvedaz-mentee-auth": "mentee-session",
      "nzvedaz-mentee-auth.0": "mentee-chunk",
      "nzvedaz-recovery-mentee": createRecoveryMarker("mentee-user"),
      "nzvedaz-general-auth": "general-session",
      "nzvedaz-general-auth.0": "general-chunk",
      "nzvedaz-recovery-general": createRecoveryMarker("general-user"),
    });
    mocks.cookies.mockResolvedValue(jar);

    await expect(
      updatePasswordAction(
        idle,
        fd({ group: "mentee", password: "newsecret123", confirmPassword: "newsecret123" }),
      ),
    ).rejects.toThrow("NEXT_REDIRECT:/login?group=mentee&reset=success");

    expect(supabase.auth.updateUser).toHaveBeenCalledWith({ password: "newsecret123" });
    expect(supabase.auth.signOut).toHaveBeenCalledWith({ scope: "local" });
    expect([...store.keys()].sort()).toEqual([
      "nzvedaz-general-auth",
      "nzvedaz-general-auth.0",
      "nzvedaz-recovery-general",
    ]);
    expect(mocks.redirect).toHaveBeenCalledWith("/login?group=mentee&reset=success");
  });

  it("lets a verified General account update its password while Mentee is also signed in", async () => {
    const verified = account("general", { userId: "general-user" });
    mocks.getVerifiedAccount.mockResolvedValue(verified);
    const supabase = makeSupabase();
    mocks.createServerSupabaseClient.mockResolvedValue(supabase);
    const { jar, store } = makeJar({
      "nzvedaz-general-auth": "general-session",
      "nzvedaz-recovery-general": createRecoveryMarker("general-user"),
      "nzvedaz-mentee-auth": "mentee-session",
      "nzvedaz-recovery-mentee": createRecoveryMarker("mentee-user"),
    });
    mocks.cookies.mockResolvedValue(jar);

    await expect(
      updatePasswordAction(
        idle,
        fd({ group: "general", password: "newsecret123", confirmPassword: "newsecret123" }),
      ),
    ).rejects.toThrow("NEXT_REDIRECT:/login?group=general&reset=success");

    expect(mocks.createServerSupabaseClient).toHaveBeenCalledWith("general");
    expect([...store.keys()].sort()).toEqual([
      "nzvedaz-mentee-auth",
      "nzvedaz-recovery-mentee",
    ]);
  });

  it("returns a generic error and keeps recovery state when the update fails", async () => {
    const verified = account("mentee", { userId: "mentee-user" });
    mocks.getVerifiedAccount.mockResolvedValue(verified);
    const supabase = makeSupabase();
    supabase.auth.updateUser.mockResolvedValue({ error: { message: "provider secret" } });
    mocks.createServerSupabaseClient.mockResolvedValue(supabase);
    const { jar, store } = makeJar({
      "nzvedaz-recovery-mentee": createRecoveryMarker("mentee-user"),
    });
    mocks.cookies.mockResolvedValue(jar);

    const result = await updatePasswordAction(
      idle,
      fd({ group: "mentee", password: "newsecret123", confirmPassword: "newsecret123" }),
    );

    expect(result.status).toBe("error");
    expect(result.message).toBe("We could not update your password right now. Please try again.");
    expect(result.message).not.toContain("provider secret");
    expect(supabase.auth.signOut).not.toHaveBeenCalled();
    expect(store.has("nzvedaz-recovery-mentee")).toBe(true);
    expect(mocks.redirect).not.toHaveBeenCalled();
  });
});

describe("updateMarketingPreferenceAction", () => {
  it("updates the General preference even when Mentee is the active session", async () => {
    mocks.loadAccountSessions.mockResolvedValue({
      general: account("general"),
      mentee: account("mentee"),
    });
    const supabase = makeSupabase();
    mocks.createServerSupabaseClient.mockResolvedValue(supabase);

    const result = await updateMarketingPreferenceAction(
      idleMarketing,
      fd({ marketingOptIn: "true" }),
    );

    expect(mocks.createServerSupabaseClient).toHaveBeenCalledWith("general");
    expect(supabase.rpc).toHaveBeenCalledWith("set_own_marketing_preference", { p_opt_in: true });
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/account");
    expect(result).toEqual({ status: "success", message: "Preference saved.", marketingOptIn: true });
  });

  it("treats an unchecked checkbox as an explicit opt-out", async () => {
    mocks.loadAccountSessions.mockResolvedValue({
      general: account("general"),
      mentee: account("mentee"),
    });
    const supabase = makeSupabase();
    mocks.createServerSupabaseClient.mockResolvedValue(supabase);

    const result = await updateMarketingPreferenceAction(idleMarketing, fd({}));

    expect(supabase.rpc).toHaveBeenCalledWith("set_own_marketing_preference", { p_opt_in: false });
    expect(result).toEqual({ status: "success", message: "Preference saved.", marketingOptIn: false });
  });

  it("does not call the RPC for Mentee-only users", async () => {
    mocks.loadAccountSessions.mockResolvedValue({ general: null, mentee: account("mentee") });
    const result = await updateMarketingPreferenceAction(
      idleMarketing,
      fd({ marketingOptIn: "true" }),
    );
    expect(result.status).toBe("error");
    expect(mocks.createServerSupabaseClient).not.toHaveBeenCalled();
  });

  it("returns a generic error without provider text when the RPC fails", async () => {
    mocks.loadAccountSessions.mockResolvedValue({ general: account("general"), mentee: null });
    const supabase = makeSupabase();
    supabase.rpc.mockResolvedValue({ data: null, error: { message: "provider secret" } });
    mocks.createServerSupabaseClient.mockResolvedValue(supabase);

    const result = await updateMarketingPreferenceAction(
      idleMarketing,
      fd({ marketingOptIn: "true" }),
    );
    expect(result).toEqual({ status: "error", message: "Could not save your preference. Try again." });
  });
});

describe("logoutAction", () => {
  it("signs out both configured groups locally and clears all auth cookies", async () => {
    const generalClient = makeSupabase();
    const menteeClient = makeSupabase();
    mocks.createServerSupabaseClient.mockImplementation(async (group: AccountGroup) =>
      group === "general" ? generalClient : menteeClient,
    );
    const { jar, store } = makeJar({
      "nzvedaz-general-auth": "g",
      "nzvedaz-general-auth.0": "g0",
      "nzvedaz-mentee-auth": "m",
      "nzvedaz-mentee-auth.1": "m1",
      "nzvedaz-recovery-general": "rg",
      "nzvedaz-recovery-mentee": "rm",
      "theme": "dark",
    });
    mocks.cookies.mockResolvedValue(jar);

    await expect(logoutAction()).rejects.toThrow("NEXT_REDIRECT:/");

    expect(generalClient.auth.signOut).toHaveBeenCalledWith({ scope: "local" });
    expect(menteeClient.auth.signOut).toHaveBeenCalledWith({ scope: "local" });
    expect([...store.keys()]).toEqual(["theme"]);
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/", "layout");
    expect(mocks.redirect).toHaveBeenCalledWith("/");
  });

  it("continues signing out and clearing cookies when one group fails", async () => {
    const menteeClient = makeSupabase();
    mocks.createServerSupabaseClient.mockImplementation(async (group: AccountGroup) => {
      if (group === "general") throw new Error("general offline");
      return menteeClient;
    });
    const { jar, store } = makeJar({
      "nzvedaz-general-auth": "g",
      "nzvedaz-mentee-auth": "m",
    });
    mocks.cookies.mockResolvedValue(jar);

    await expect(logoutAction()).rejects.toThrow("NEXT_REDIRECT:/");

    expect(menteeClient.auth.signOut).toHaveBeenCalledWith({ scope: "local" });
    expect([...store.keys()]).toEqual([]);
  });

  it("clears both groups' cookies even when Supabase is not configured", async () => {
    mocks.getAuthGroupConfig.mockReturnValue(null);
    const { jar, store } = makeJar({
      "nzvedaz-general-auth": "g",
      "nzvedaz-general-auth.0": "g0",
      "nzvedaz-mentee-auth": "m",
      "nzvedaz-mentee-auth.0": "m0",
    });
    mocks.cookies.mockResolvedValue(jar);

    await expect(logoutAction()).rejects.toThrow("NEXT_REDIRECT:/");

    expect(mocks.createServerSupabaseClient).not.toHaveBeenCalled();
    expect([...store.keys()]).toEqual([]);
  });
});
