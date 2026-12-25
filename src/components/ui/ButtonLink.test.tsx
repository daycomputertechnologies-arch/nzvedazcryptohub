import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ButtonLink } from "@/components/ui/ButtonLink";

describe("ButtonLink", () => {
  it("renders an internal link", () => {
    render(<ButtonLink href="/learn">Start Learning</ButtonLink>);
    expect(screen.getByRole("link", { name: "Start Learning" })).toHaveAttribute("href", "/learn");
  });
  it("adds external attributes when requested", () => {
    render(<ButtonLink href="https://bigfiveswap.io/" external>Big Five Swap</ButtonLink>);
    const link = screen.getByRole("link", { name: "Big Five Swap" });
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });
  it("uses dark text on the primary gradient and never white text", () => {
    render(<ButtonLink href="/learn">Primary</ButtonLink>);
    const link = screen.getByRole("link", { name: "Primary" });
    expect(link).toHaveClass("text-bg");
    expect(link).not.toHaveClass("text-white");
  });
  it("keeps small and medium buttons at least 44px tall", () => {
    render(
      <>
        <ButtonLink href="/learn" size="sm">Small</ButtonLink>
        <ButtonLink href="/learn" size="md">Medium</ButtonLink>
      </>,
    );
    const small = screen.getByRole("link", { name: "Small" });
    const medium = screen.getByRole("link", { name: "Medium" });
    expect(small).toHaveClass("min-h-11");
    expect(small).not.toHaveClass("h-9");
    expect(medium).toHaveClass("h-11");
  });
});
