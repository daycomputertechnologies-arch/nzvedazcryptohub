import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getAdminContext: vi.fn(),
  isAdminTwoFaEnabled: vi.fn(),
  hasTrustedAdminSession: vi.fn(),
  redirect: vi.fn((url: string) => {
    throw new Error(`REDIRECT:${url}`);
  }),
}));

vi.mock("next/navigation", () => ({
  redirect: mocks.redirect,
}));
vi.mock("./auth", () => ({
  getAdminContext: mocks.getAdminContext,
}));
vi.mock("./twofa", () => ({
  isAdminTwoFaEnabled: mocks.isAdminTwoFaEnabled,
  hasTrustedAdminSession: mocks.hasTrustedAdminSession,
}));

import { requireAdminPanelAction, requireAdminPanelPage } from "./access";

const admin = { email: "admin@example.com", fullName: "Admin User" };

beforeEach(() => {
  vi.clearAllMocks();
  mocks.getAdminContext.mockResolvedValue(admin);
  mocks.isAdminTwoFaEnabled.mockReturnValue(false);
  mocks.hasTrustedAdminSession.mockResolvedValue(false);
});

describe("requireAdminPanelPage", () => {
  it("redirects to login when not signed in as admin", async () => {
    mocks.getAdminContext.mockResolvedValue(null);
    await expect(requireAdminPanelPage()).rejects.toThrow("REDIRECT:/login?next=%2Fadmin");
    expect(mocks.isAdminTwoFaEnabled).not.toHaveBeenCalled();
  });

  it("returns the admin when 2FA is disabled", async () => {
    await expect(requireAdminPanelPage()).resolves.toEqual(admin);
    expect(mocks.hasTrustedAdminSession).not.toHaveBeenCalled();
  });

  it("redirects to verify when 2FA is enabled without a trusted session", async () => {
    mocks.isAdminTwoFaEnabled.mockReturnValue(true);
    await expect(requireAdminPanelPage()).rejects.toThrow("REDIRECT:/admin/verify");
    expect(mocks.hasTrustedAdminSession).toHaveBeenCalledWith("admin@example.com");
  });

  it("allows the page when 2FA is enabled with a trusted session", async () => {
    mocks.isAdminTwoFaEnabled.mockReturnValue(true);
    mocks.hasTrustedAdminSession.mockResolvedValue(true);
    await expect(requireAdminPanelPage()).resolves.toEqual(admin);
  });
});

describe("requireAdminPanelAction", () => {
  it("throws when not signed in as admin", async () => {
    mocks.getAdminContext.mockResolvedValue(null);
    await expect(requireAdminPanelAction()).rejects.toThrow("Admin access required.");
  });

  it("skips trusted-session checks when 2FA is disabled", async () => {
    await expect(requireAdminPanelAction()).resolves.toEqual(admin);
    expect(mocks.hasTrustedAdminSession).not.toHaveBeenCalled();
  });

  it("throws when 2FA is enabled without a trusted session", async () => {
    mocks.isAdminTwoFaEnabled.mockReturnValue(true);
    await expect(requireAdminPanelAction()).rejects.toThrow("Admin verification required.");
    expect(mocks.hasTrustedAdminSession).toHaveBeenCalledWith("admin@example.com");
  });

  it("allows the action when 2FA is enabled with a trusted session", async () => {
    mocks.isAdminTwoFaEnabled.mockReturnValue(true);
    mocks.hasTrustedAdminSession.mockResolvedValue(true);
    await expect(requireAdminPanelAction()).resolves.toEqual(admin);
  });
});
