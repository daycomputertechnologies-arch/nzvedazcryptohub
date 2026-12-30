import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AuthGroupToggle } from "./AuthGroupToggle";

function hrefOf(name: string): URL {
  return new URL(screen.getByRole("link", { name }).getAttribute("href") ?? "", "https://nzvedaz.invalid");
}

describe("AuthGroupToggle", () => {
  it("keeps both options visible and marks the selected group", () => {
    render(<AuthGroupToggle path="/login" group="general" next="/learn" />);
    expect(screen.getByRole("link", { name: "General" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Mentee" })).not.toHaveAttribute("aria-current");
    expect(hrefOf("Mentee").searchParams.get("group")).toBe("mentee");
    expect(hrefOf("Mentee").searchParams.get("next")).toBe("/learn");
  });

  it("preserves safe next only and switches the path, group and next", () => {
    render(<AuthGroupToggle path="/register" group="mentee" next="/learn/bitcoin?step=2" />);
    const general = hrefOf("General");
    expect(general.pathname).toBe("/register");
    expect(general.searchParams.get("group")).toBe("general");
    expect(general.searchParams.get("next")).toBe("/learn/bitcoin?step=2");
  });

  it("omits an external or malformed next", () => {
    render(<AuthGroupToggle path="/login" group="general" next="https://evil.test" />);
    expect(hrefOf("Mentee").searchParams.get("next")).toBeNull();
  });

  it("keeps the other group reachable when the selected group is unavailable", () => {
    render(
      <AuthGroupToggle
        path="/login"
        group="mentee"
        configuredGroups={{ general: true, mentee: false }}
      />,
    );
    expect(screen.getByRole("link", { name: "Mentee" })).toHaveAttribute("data-unavailable", "true");
    expect(hrefOf("General").searchParams.get("group")).toBe("general");
  });
});
