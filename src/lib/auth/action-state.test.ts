import { describe, expect, it } from "vitest";
import { getAuthActionMessage, getAuthActionMessageForCode } from "./action-state";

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

  it("maps every known code and never returns raw text for unknown URL values", () => {
    const expected: Record<string, string> = {
      "check-email": "Check your email to verify your account.",
      "password-updated": "Your password has been updated. Log in with your new password.",
      "invalid-input": "Check the highlighted fields.",
      "invalid-recovery": "Your recovery link is invalid or expired. Request a new one.",
      "invalid-credentials":
        "We could not log you in. Check your email and password. You can also request a magic link or reset your password.",
      "email-unverified":
        "Verify your email before logging in. You can request a new verification link or reset your password.",
      "magic-link-sent": "If that account exists, a magic link is on its way.",
      "verification-email-sent":
        "If that account needs verification, a new verification link is on its way.",
      "reset-email-sent": "If that account exists, a reset link is on its way.",
      unavailable: "Accounts are not available yet. Please try again shortly.",
      "callback-failed": "We could not complete that sign-in link. Request a new link or log in again.",
      "invalid-group": "Choose a General or Mentee account and try again.",
    };
    for (const [code, copy] of Object.entries(expected)) {
      expect(getAuthActionMessage(code as never)).toBe(copy);
    }
    expect(getAuthActionMessageForCode("<script>alert(1)</script>")).toBeUndefined();
    expect(getAuthActionMessageForCode(undefined)).toBeUndefined();
    expect(getAuthActionMessageForCode("callback-failed")).toBe(expected["callback-failed"]);
  });
});
