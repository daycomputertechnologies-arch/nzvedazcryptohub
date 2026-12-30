import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  loadAccountSessions: vi.fn(),
  selectActiveAccount: vi.fn(),
  createMenteeAdminClient: vi.fn(),
  isAdminTwoFaEnabled: vi.fn(),
  hasTrustedAdminSession: vi.fn(),
}));

vi.mock("@/lib/auth/session", () => ({
  loadAccountSessions: mocks.loadAccountSessions,
  selectActiveAccount: mocks.selectActiveAccount,
}));
vi.mock("@/lib/supabase/admin", () => ({
  createMenteeAdminClient: mocks.createMenteeAdminClient,
}));
vi.mock("./twofa", () => ({
  isAdminTwoFaEnabled: mocks.isAdminTwoFaEnabled,
  hasTrustedAdminSession: mocks.hasTrustedAdminSession,
}));

import { getAdminContext, requireAdmin } from "./auth";

const active = {
  group: "general" as const,
  userId: "user-1",
  email: "Admin@Example.com",
  fullName: "Admin User",
  marketingOptIn: false,
  welcomeEmailSentAt: null,
};

function mockAdminLookup(result: { data: unknown; error: { message: string } | null }) {
  const maybeSingle = vi.fn(async () => result);
  const eq = vi.fn(() => ({ maybeSingle }));
  const select = vi.fn(() => ({ eq }));
  const from = vi.fn(() => ({ select }));
  mocks.createMenteeAdminClient.mockReturnValue({ from });
  return { from, select, eq, maybeSingle };
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.loadAccountSessions.mockResolvedValue({ general: active, mentee: null });
  mocks.selectActiveAccount.mockReturnValue(active);
  mocks.isAdminTwoFaEnabled.mockReturnValue(false);
  mocks.hasTrustedAdminSession.mockResolvedValue(false);
});

describe("getAdminContext", () => {
  it("returns null when no verified account is signed in", async () => {
    mocks.selectActiveAccount.mockReturnValue(null);
    expect(await getAdminContext()).toBeNull();
    expect(mocks.createMenteeAdminClient).not.toHaveBeenCalled();
  });

  it("matches allowed admin emails case-insensitively", async () => {
    const query = mockAdminLookup({ data: { email: "admin@example.com" }, error: null });
    await expect(getAdminContext()).resolves.toEqual({
      email: "admin@example.com",
      fullName: "Admin User",
    });
    expect(query.from).toHaveBeenCalledWith("admins");
    expect(query.eq).toHaveBeenCalledWith("email", "admin@example.com");
  });

  it("returns null when the account is not an admin or lookup fails", async () => {
    mockAdminLookup({ data: null, error: null });
    await expect(getAdminContext()).resolves.toBeNull();

    mockAdminLookup({ data: null, error: { message: "boom" } });
    await expect(getAdminContext()).resolves.toBeNull();
  });

  it("returns null when the admin lookup throws", async () => {
    mocks.createMenteeAdminClient.mockImplementation(() => {
      throw new Error("not configured");
    });
    await expect(getAdminContext()).resolves.toBeNull();
  });
});

describe("requireAdmin", () => {
  it("throws when the signed-in user is not an admin", async () => {
    mockAdminLookup({ data: null, error: null });
    await expect(requireAdmin()).rejects.toThrow("Admin access required.");
    expect(mocks.isAdminTwoFaEnabled).not.toHaveBeenCalled();
    expect(mocks.hasTrustedAdminSession).not.toHaveBeenCalled();
  });

  it("bypasses trusted-session checks while 2FA is disabled", async () => {
    mockAdminLookup({ data: { email: "admin@example.com" }, error: null });
    await expect(requireAdmin()).resolves.toEqual({
      email: "admin@example.com",
      fullName: "Admin User",
    });
    expect(mocks.isAdminTwoFaEnabled).toHaveBeenCalledTimes(1);
    expect(mocks.hasTrustedAdminSession).not.toHaveBeenCalled();
  });

  it("requires a trusted session when 2FA is enabled", async () => {
    mockAdminLookup({ data: { email: "admin@example.com" }, error: null });
    mocks.isAdminTwoFaEnabled.mockReturnValue(true);
    mocks.hasTrustedAdminSession.mockResolvedValue(false);

    await expect(requireAdmin()).rejects.toThrow("Admin verification required.");
    expect(mocks.hasTrustedAdminSession).toHaveBeenCalledWith("admin@example.com");
  });

  it("allows admin access with a trusted session when 2FA is enabled", async () => {
    mockAdminLookup({ data: { email: "admin@example.com" }, error: null });
    mocks.isAdminTwoFaEnabled.mockReturnValue(true);
    mocks.hasTrustedAdminSession.mockResolvedValue(true);

    await expect(requireAdmin()).resolves.toEqual({
      email: "admin@example.com",
      fullName: "Admin User",
    });
  });
});
