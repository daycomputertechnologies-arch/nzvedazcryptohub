import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { FoundationCommunitySection } from "@/components/home/FoundationCommunitySection";

it("introduces Foundation, Women in Crypto and Nzvedaz Nodes", () => {
  render(<FoundationCommunitySection />);
  expect(screen.getByRole("heading", { name: "Built for Community. Powered by Knowledge." })).toBeInTheDocument();
  expect(screen.getByText("NZVEDAZ Foundation")).toBeInTheDocument();
  expect(screen.getByText("Women in Crypto")).toBeInTheDocument();
  expect(screen.getByText("Nzvedaz Nodes")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "About NZVEDAZ" })).toHaveAttribute("href", "/about");
});
