import { describe, expect, it } from "vitest";
import { resolveLessonAccess } from "./access";
import type { AccountSessions, VerifiedAccount } from "./session";

function account(group: "general" | "mentee"): VerifiedAccount {
  return {
    group,
    userId: `${group}-user`,
    email: `${group}@example.com`,
    fullName: group,
    marketingOptIn: false,
    welcomeEmailSentAt: null,
  };
}

function sessions(
  general: VerifiedAccount | null,
  mentee: VerifiedAccount | null,
): AccountSessions {
  return { general, mentee };
}

describe("resolveLessonAccess", () => {
  it("always allows public lessons", () => {
    expect(resolveLessonAccess("public", sessions(null, null), false)).toBe("allow");
  });

  it("allows a verified Mentee, including when both groups are signed in", () => {
    expect(
      resolveLessonAccess("mentee", sessions(null, account("mentee")), true),
    ).toBe("allow");
    expect(
      resolveLessonAccess(
        "mentee",
        sessions(account("general"), account("mentee")),
        true,
      ),
    ).toBe("allow");
  });

  it("returns unavailable when auth is not configured", () => {
    expect(resolveLessonAccess("mentee", sessions(null, null), false)).toBe(
      "unavailable",
    );
  });

  it("returns guest for a signed-out or stale session", () => {
    expect(resolveLessonAccess("mentee", sessions(null, null), true)).toBe("guest");
  });

  it("returns general for a verified General-only account", () => {
    expect(
      resolveLessonAccess("mentee", sessions(account("general"), null), true),
    ).toBe("general");
  });
});
