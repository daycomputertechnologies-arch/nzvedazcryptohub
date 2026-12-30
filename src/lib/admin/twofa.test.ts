import crypto from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  cookies: vi.fn(),
  createMenteeAdminClient: vi.fn(),
  sendAdminOtpEmail: vi.fn(),
}));

vi.mock("next/headers", () => ({ cookies: mocks.cookies }));
vi.mock("@/lib/supabase/admin", () => ({
  createMenteeAdminClient: mocks.createMenteeAdminClient,
}));
vi.mock("@/lib/email/resend", () => ({
  sendAdminOtpEmail: mocks.sendAdminOtpEmail,
}));

import {
  createAndSendAdminOtp,
  hasTrustedAdminSession,
  isAdminTwoFaEnabled,
  verifyAdminOtp,
} from "./twofa";

type QueryCall = { table: string; method: string; args: unknown[] };

type AdminClientOptions = {
  otpRow?: { id: string; code_hash: string; attempt_count?: number } | null;
  consumeData?: { id: string } | null;
  trustedSession?: { id: string } | null;
  insertOtpError?: { message: string } | null;
  trustInsertError?: { message: string } | null;
};

function setupAdminClient(options: AdminClientOptions = {}) {
  const calls: QueryCall[] = [];
  const from = vi.fn((table: string) => {
    const state: { methods: QueryCall[] } = { methods: [] };
    const record = (method: string, args: unknown[], result?: unknown) => {
      const call = { table, method, args };
      calls.push(call);
      state.methods.push(call);
      return result;
    };
    const builder: Record<string, unknown> = {};
    builder.select = vi.fn((...args: unknown[]) => record("select", args, builder));
    builder.update = vi.fn((...args: unknown[]) => record("update", args, builder));
    builder.insert = vi.fn((...args: unknown[]) => record("insert", args, builder));
    builder.eq = vi.fn((...args: unknown[]) => record("eq", args, builder));
    builder.is = vi.fn((...args: unknown[]) => record("is", args, builder));
    builder.gt = vi.fn((...args: unknown[]) => record("gt", args, builder));
    builder.order = vi.fn((...args: unknown[]) => record("order", args, builder));
    builder.limit = vi.fn((...args: unknown[]) => record("limit", args, builder));

    const resolveMaybeSingle = async () => {
      if (table === "admin_otp_codes") {
        if (state.methods.some((m) => m.method === "update")) {
          return { data: options.consumeData ?? null, error: null };
        }
        return { data: options.otpRow ?? null, error: null };
      }
      if (table === "admin_trusted_sessions") {
        return { data: options.trustedSession ?? null, error: null };
      }
      return { data: null, error: null };
    };

    builder.maybeSingle = vi.fn(resolveMaybeSingle);
    builder.then = (
      onFulfilled: (value: unknown) => unknown,
      onRejected?: (reason: unknown) => unknown,
    ) => {
      let result: unknown = { data: null, error: null };
      if (table === "admin_otp_codes" && state.methods.some((m) => m.method === "insert")) {
        result = { data: null, error: options.insertOtpError ?? null };
      } else if (
        table === "admin_trusted_sessions" &&
        state.methods.some((m) => m.method === "insert")
      ) {
        result = { data: null, error: options.trustInsertError ?? null };
      }
      return Promise.resolve(result).then(onFulfilled, onRejected);
    };

    return builder;
  });

  const client = { from };
  mocks.createMenteeAdminClient.mockReturnValue(client);
  return { client, from, calls };
}

function callsFor(calls: QueryCall[], table: string, method: string) {
  return calls.filter((c) => c.table === table && c.method === method).map((c) => c.args);
}

function sha256(value: string): string {
  return crypto.createHash("sha256").update(value).digest("hex");
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.cookies.mockResolvedValue({ get: vi.fn(), set: vi.fn() });
  mocks.sendAdminOtpEmail.mockResolvedValue("sent");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("isAdminTwoFaEnabled", () => {
  it("is true only when ADMIN_2FA_ENABLED is exactly true", () => {
    vi.stubEnv("ADMIN_2FA_ENABLED", "");
    expect(isAdminTwoFaEnabled()).toBe(false);
    vi.stubEnv("ADMIN_2FA_ENABLED", "false");
    expect(isAdminTwoFaEnabled()).toBe(false);
    vi.stubEnv("ADMIN_2FA_ENABLED", "true");
    expect(isAdminTwoFaEnabled()).toBe(true);
  });
});

describe("createAndSendAdminOtp", () => {
  it("invalidates prior unconsumed codes, stores a new hash, and sends the email", async () => {
    const { calls } = setupAdminClient();
    await expect(createAndSendAdminOtp("Admin@Example.com")).resolves.toEqual({
      ok: true,
      message: "Admin verification code sent.",
    });

    const updates = calls.filter((c) => c.table === "admin_otp_codes" && c.method === "update");
    expect(updates).toHaveLength(1);
    expect(updates[0]?.args[0]).toMatchObject({ consumed_at: expect.any(String) });
    expect(callsFor(calls, "admin_otp_codes", "eq")).toContainEqual(["email", "admin@example.com"]);
    expect(callsFor(calls, "admin_otp_codes", "is")).toContainEqual(["consumed_at", null]);

    const inserts = calls.filter((c) => c.table === "admin_otp_codes" && c.method === "insert");
    expect(inserts).toHaveLength(1);
    const payload = inserts[0]?.args[0] as { email: string; code_hash: string; expires_at: string };
    expect(payload.email).toBe("admin@example.com");
    expect(payload.code_hash).toMatch(/^[0-9a-f]{64}$/);
    expect(new Date(payload.expires_at).getTime()).toBeGreaterThan(Date.now());

    expect(mocks.sendAdminOtpEmail).toHaveBeenCalledWith(
      expect.objectContaining({ to: "admin@example.com", expiresInMinutes: 10 }),
    );
  });

  it("returns an error when the verification email cannot be sent", async () => {
    setupAdminClient();
    mocks.sendAdminOtpEmail.mockResolvedValue("failed");
    await expect(createAndSendAdminOtp("admin@example.com")).resolves.toEqual({
      ok: false,
      message: "Could not send the verification email. Check that the Resend domain is verified.",
    });
  });
});

describe("verifyAdminOtp", () => {
  it("queries the latest unconsumed, unexpired code row", async () => {
    setupAdminClient({ otpRow: null });
    await expect(verifyAdminOtp("Admin@Example.com", "123456")).resolves.toEqual({
      ok: false,
      message: "Invalid or expired code.",
    });

    const calls = mocks.createMenteeAdminClient.mock.results[0]?.value.from.mock.calls;
    expect(calls?.[0]).toEqual(["admin_otp_codes"]);
  });

  it("orders OTP lookup by newest created_at and inspects only one row", async () => {
    const { calls } = setupAdminClient({ otpRow: null });
    await verifyAdminOtp("admin@example.com", "123456");

    expect(callsFor(calls, "admin_otp_codes", "order")).toEqual([
      ["created_at", { ascending: false }],
    ]);
    expect(callsFor(calls, "admin_otp_codes", "limit")).toEqual([[1]]);
    expect(callsFor(calls, "admin_otp_codes", "is")).toContainEqual(["consumed_at", null]);
    expect(callsFor(calls, "admin_otp_codes", "gt")[0]?.[0]).toBe("expires_at");
  });

  it("increments attempt_count on a wrong code and emits no trusted session", async () => {
    const { calls } = setupAdminClient({
      otpRow: { id: "otp-1", code_hash: sha256("654321"), attempt_count: 2 },
    });
    await expect(verifyAdminOtp("admin@example.com", "123456")).resolves.toEqual({
      ok: false,
      message: "Invalid or expired code.",
    });

    const update = calls.filter(
      (c) =>
        c.table === "admin_otp_codes" &&
        c.method === "update" &&
        !("consumed_at" in (c.args[0] as Record<string, unknown>)),
    );
    expect(update).toHaveLength(1);
    expect(update[0]?.args[0]).toEqual({ attempt_count: 3 });
    expect(callsFor(calls, "admin_trusted_sessions", "insert")).toHaveLength(0);
  });

  it("consumes the OTP after the fifth failed attempt", async () => {
    const { calls } = setupAdminClient({
      otpRow: { id: "otp-1", code_hash: sha256("654321"), attempt_count: 4 },
    });
    await verifyAdminOtp("admin@example.com", "123456");

    const update = calls.filter(
      (c) =>
        c.table === "admin_otp_codes" &&
        c.method === "update" &&
        "attempt_count" in (c.args[0] as Record<string, unknown>),
    );
    expect(update[0]?.args[0]).toMatchObject({
      attempt_count: 5,
      consumed_at: expect.any(String),
    });
  });

  it("marks a valid code consumed, inserts a trusted session, and sets the cookie", async () => {
    const code = "654321";
    const { calls } = setupAdminClient({
      otpRow: { id: "otp-1", code_hash: sha256(code), attempt_count: 0 },
      consumeData: { id: "otp-1" },
    });
    const set = vi.fn();
    mocks.cookies.mockResolvedValue({ get: vi.fn(), set });

    await expect(verifyAdminOtp("admin@example.com", ` ${code} `)).resolves.toEqual({
      ok: true,
      message: "Admin access verified.",
    });

    const consumeUpdate = calls.filter(
      (c) =>
        c.table === "admin_otp_codes" &&
        c.method === "update" &&
        "consumed_at" in (c.args[0] as Record<string, unknown>),
    );
    expect(consumeUpdate).toHaveLength(1);
    expect(callsFor(calls, "admin_otp_codes", "is")).toContainEqual(["consumed_at", null]);

    const trustedInserts = callsFor(calls, "admin_trusted_sessions", "insert");
    expect(trustedInserts).toHaveLength(1);
    expect(trustedInserts[0]?.[0]).toMatchObject({
      email: "admin@example.com",
      token_hash: expect.stringMatching(/^[0-9a-f]{64}$/),
      expires_at: expect.any(String),
    });

    expect(set).toHaveBeenCalledWith(
      "nzvedaz-admin-2fa",
      expect.stringMatching(/^[0-9a-f]{64}$/),
      expect.objectContaining({
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 24 * 60 * 60,
      }),
    );
  });

  it("fails if only one of two concurrent consume attempts wins", async () => {
    const code = "654321";
    setupAdminClient({
      otpRow: { id: "otp-1", code_hash: sha256(code), attempt_count: 0 },
      consumeData: null,
    });
    await expect(verifyAdminOtp("admin@example.com", code)).resolves.toEqual({
      ok: false,
      message: "Invalid or expired code.",
    });
  });
});

describe("hasTrustedAdminSession", () => {
  it("returns false when the cookie is absent", async () => {
    mocks.cookies.mockResolvedValue({ get: vi.fn(() => undefined), set: vi.fn() });
    await expect(hasTrustedAdminSession("admin@example.com")).resolves.toBe(false);
    expect(mocks.createMenteeAdminClient).not.toHaveBeenCalled();
  });

  it("returns false when no matching unexpired trusted session exists", async () => {
    mocks.cookies.mockResolvedValue({
      get: vi.fn(() => ({ value: "token-123" })),
      set: vi.fn(),
    });
    setupAdminClient({ trustedSession: null });
    await expect(hasTrustedAdminSession("Admin@Example.com")).resolves.toBe(false);
  });

  it("checks the stored token hash for the admin email and returns true when found", async () => {
    mocks.cookies.mockResolvedValue({
      get: vi.fn(() => ({ value: "token-123" })),
      set: vi.fn(),
    });
    const { calls } = setupAdminClient({ trustedSession: { id: "session-1" } });
    await expect(hasTrustedAdminSession("Admin@Example.com")).resolves.toBe(true);

    expect(callsFor(calls, "admin_trusted_sessions", "eq")).toContainEqual([
      "email",
      "admin@example.com",
    ]);
    expect(callsFor(calls, "admin_trusted_sessions", "eq")).toContainEqual([
      "token_hash",
      sha256("token-123"),
    ]);
    expect(callsFor(calls, "admin_trusted_sessions", "gt")[0]?.[0]).toBe("expires_at");
  });
});
