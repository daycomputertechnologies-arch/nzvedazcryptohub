import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MarketOverview } from "@/components/market/MarketOverview";
import type { MarketAsset, MarketSnapshot } from "@/lib/market/types";

const mk = (id: string, rank: number, change24h: number): MarketAsset => ({
  id, rank, symbol: id.toUpperCase(), name: id, image: "", price: 100, change24h, marketCap: 1000, volume24h: 100,
});

const snapshot: MarketSnapshot = {
  topAssets: [],
  topGainers: [mk("sol", 5, 12.345), mk("ada", 9, 3.2)],
  topLosers: [mk("doge", 8, -4.5)],
  global: { totalMarketCapUsd: 2_400_000_000_000, totalVolume24hUsd: 95_000_000_000, btcDominancePct: 58.4, marketCapChange24hPct: -0.42, updatedAt: "2026-12-22T19:49:00.000Z" },
  fetchedAt: "2026-12-22T19:49:00.000Z",
};

describe("MarketOverview", () => {
  it("renders global stats and movers", () => {
    render(<MarketOverview snapshot={snapshot} />);
    expect(screen.getByRole("heading", { name: "The Market at a Glance" })).toBeInTheDocument();
    expect(screen.getByText("$2.4T")).toBeInTheDocument();
    expect(screen.getByText("$95B")).toBeInTheDocument();
    expect(screen.getByText("58.4%")).toBeInTheDocument();
    expect(screen.getByText("-0.42%")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /SOL/i })).toHaveAttribute("href", "/markets/sol");
    expect(screen.getByRole("link", { name: /DOGE/i })).toHaveAttribute("href", "/markets/doge");
    expect(screen.getByRole("link", { name: "Explore Markets" })).toHaveAttribute("href", "/markets");
  });

  it("renders an unavailable state without a snapshot", () => {
    render(<MarketOverview snapshot={null} />);
    expect(screen.getByText(/Live market data is temporarily unavailable/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Explore Markets" })).toHaveAttribute("href", "/markets");
  });

  it("handles missing global stats while keeping movers", () => {
    render(<MarketOverview snapshot={{ ...snapshot, global: null }} />);
    expect(screen.getByText(/Global market statistics are temporarily unavailable/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /SOL/i })).toBeInTheDocument();
  });
});
