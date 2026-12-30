import { describe, expect, it } from "vitest";
import { buildAuthPageHref, buildCallbackUrl, resolveSafeNextPath } from "./urls";

describe("urls", () => {
  it("resolves invalid next values to /dashboard", () => {
    expect(resolveSafeNextPath(undefined)).toBe("/dashboard");
    expect(resolveSafeNextPath("")).toBe("/dashboard");
    expect(resolveSafeNextPath("   ")).toBe("/dashboard");
    expect(resolveSafeNextPath("https://evil.test")).toBe("/dashboard");
    expect(resolveSafeNextPath("//evil.test")).toBe("/dashboard");
    expect(resolveSafeNextPath("/\\evil.test")).toBe("/dashboard");
    expect(resolveSafeNextPath("\\\\evil.test")).toBe("/dashboard");
    expect(resolveSafeNextPath("http://localhost:3000/evil")).toBe("/dashboard");
  });

  it("preserves same-origin paths with query and hash", () => {
    expect(resolveSafeNextPath("/dashboard?tab=1#top")).toBe("/dashboard?tab=1#top");
    expect(
      resolveSafeNextPath("/learn/bitcoin/what-is-bitcoin?step=2#quiz"),
    ).toBe("/learn/bitcoin/what-is-bitcoin?step=2#quiz");
  });

  it("buildCallbackUrl produces the correct callback URL string with encoded next param", () => {
    const result = buildCallbackUrl("https://nzvedaz.invalid", "general", "/dashboard?tab=1");
    expect(result).toBe("https://nzvedaz.invalid/auth/callback?group=general&next=%2Fdashboard%3Ftab%3D1");
  });

  it("preserves a configured site path prefix in callback URLs", () => {
    expect(buildCallbackUrl("https://nzvedaz.example/app", "mentee", "/learn")).toBe(
      "https://nzvedaz.example/app/auth/callback?group=mentee&next=%2Flearn",
    );
  });

  it("buildAuthPageHref keeps only expected query parameters", () => {
    const href = buildAuthPageHref("/login", { group: "general", next: "/dashboard" });
    const url = new URL(href, "https://nzvedaz.invalid");
    expect(url.pathname).toBe("/login");
    expect(url.searchParams.get("group")).toBe("general");
    expect(url.searchParams.get("next")).toBe("/dashboard");
    expect(url.searchParams.get("error")).toBeNull();
  });
});
