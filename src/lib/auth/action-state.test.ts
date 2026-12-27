import { describe, expect, it } from "vitest";
import { getAuthActionMessage } from "./action-state";

describe("action state", () => {
  it("returns exact copy for known action codes", () => {
    expect(getAuthActionMessage("invalid-credentials")).toBe(
      "We could not log you in. Check your email and password. You can also request a magic link or reset your password.",
    );
    expect(getAuthActionMessage("magic-link-sent")).toBe(
      "If that account exists, a magic link is on its way.",
    );
    expect(getAuthActionMessage("verification-email-sent")).toBe(
      "If that account needs verification, a new verification link is on its way.",
    );
    expect(getAuthActionMessage("reset-email-sent")).toBe(
      "If that account exists, a reset link is on its way.",
    );
    expect(getAuthActionMessage("unavailable")).toBe(
      "Accounts are not available yet. Please try again shortly.",
    );
  });

  it("returns undefined for unknown codes", () => {
    expect(getAuthActionMessage("unknown-code" as never)).toBeUndefined();
  });
});
