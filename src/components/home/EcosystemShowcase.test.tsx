import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { EcosystemShowcase } from "@/components/home/EcosystemShowcase";

describe("EcosystemShowcase", () => {
  it("separates products and community initiatives with official logos", () => {
    render(<EcosystemShowcase />);

    expect(screen.getByRole("heading", { name: "Decentralised Products" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Community Initiatives" })).toBeInTheDocument();

    const cards = screen.getAllByRole("article");
    expect(cards).toHaveLength(6);

    for (const name of ["Big Five Token", "BabyBFT", "Big Five Swap", "NZVEDAZ Foundation", "Women in Crypto", "Nzvedaz Nodes"]) {
      expect(screen.getByText(name)).toBeInTheDocument();
    }

    const nodesCard = screen.getByText("Nzvedaz Nodes").closest("article");
    expect(nodesCard).not.toBeNull();
    expect(within(nodesCard!).getByText(/Official asset pending/i)).toBeInTheDocument();

    const bftCard = screen.getByText("Big Five Token").closest("article");
    expect(bftCard).not.toBeNull();
    expect(within(bftCard!).getByText(/Official logo/i)).toBeInTheDocument();
    expect(within(bftCard!).getByRole("link")).toHaveAttribute("href", "/ecosystem/big-five-token");
  });
});
