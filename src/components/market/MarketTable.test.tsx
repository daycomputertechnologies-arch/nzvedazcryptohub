import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { MarketTable } from "@/components/market/MarketTable";
import type { MarketAsset } from "@/lib/market/types";

const mk = (
  id: string,
  rank: number,
  change24h: number | null,
): MarketAsset => ({
  id,
  rank,
  symbol: id.toUpperCase(),
  name: id,
  image: "",
  price: rank * 10,
  change24h,
  marketCap: rank * 1000,
  volume24h: rank * 100,
});

const assets: MarketAsset[] = [mk("beta", 2, -4.5), mk("alpha", 1, 2.5), mk("gamma", 3, null)];

function rowNames(): string[] {
  return screen
    .getAllByRole("row")
    .slice(1)
    .map((row) => within(row).getAllByRole("cell")[1].textContent ?? "");
}

describe("MarketTable", () => {
  it("renders rows sorted by rank by default with links to asset pages", () => {
    render(<MarketTable assets={assets} />);
    expect(rowNames()[0]).toContain("alpha");
    expect(screen.getByRole("link", { name: /alpha/i })).toHaveAttribute("href", "/markets/alpha");
    expect(screen.getByRole("columnheader", { name: /Rank/i })).toHaveAttribute(
      "aria-sort",
      "ascending",
    );
  });

  it("sorts by 24h change descending on first click and keeps null changes last", async () => {
    const user = userEvent.setup();
    render(<MarketTable assets={assets} />);
    await user.click(screen.getByRole("button", { name: "24h" }));
    expect(rowNames()[0]).toContain("alpha");
    expect(rowNames()[1]).toContain("beta");
    expect(rowNames()[2]).toContain("gamma");
    expect(screen.getByRole("columnheader", { name: "24h" })).toHaveAttribute(
      "aria-sort",
      "descending",
    );
    await user.click(screen.getByRole("button", { name: "24h" }));
    expect(rowNames()[0]).toContain("beta");
    expect(rowNames()[2]).toContain("gamma");
  });

  it("renders an unavailable state without assets", () => {
    render(<MarketTable assets={[]} />);
    expect(screen.getByText(/Live market data is temporarily unavailable/i)).toBeInTheDocument();
  });
});
