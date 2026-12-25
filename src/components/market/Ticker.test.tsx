import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Ticker } from "@/components/market/Ticker";
import type { MarketAsset } from "@/lib/market/types";

const assets: MarketAsset[] = [
  { id: "bitcoin", rank: 1, symbol: "BTC", name: "Bitcoin", image: "https://coin-images.coingecko.com/btc.png", price: 45277, change24h: 1.5, marketCap: 900000000000, volume24h: 30000000000 },
  { id: "ethereum", rank: 2, symbol: "ETH", name: "Ethereum", image: "https://coin-images.coingecko.com/eth.png", price: 1476.34, change24h: null, marketCap: 180000000000, volume24h: 12000000000 },
];

describe("Ticker", () => {
  it("renders accessible items with a decorative duplicate loop", () => {
    const { container } = render(<Ticker assets={assets} updatedAt="2026-12-22T19:49:00.000Z" />);
    expect(screen.getByRole("region", { name: /Live top 10 cryptocurrencies/i })).toBeInTheDocument();
    const btc = screen.getByRole("link", { name: /Bitcoin/i });
    expect(btc).toHaveAttribute("href", "/markets/bitcoin");
    expect(within(btc).getByText("+1.50%")).toBeInTheDocument();
    const eth = screen.getByRole("link", { name: /Ethereum/i });
    expect(eth).toHaveAttribute("href", "/markets/ethereum");
    expect(within(eth).getByText("—")).toBeInTheDocument();
    expect(container.querySelectorAll('a[href="/markets/bitcoin"]')).toHaveLength(2);
    expect(screen.getByText(/Data by CoinGecko/i)).toBeInTheDocument();
    expect(screen.getByText(/19:49 UTC/)).toBeInTheDocument();
  });

  it("pins animation and reduced-motion classes", () => {
    render(<Ticker assets={assets} />);
    const track = screen.getByTestId("ticker-track");
    expect(track.className).toContain("motion-safe:animate-marquee");
    expect(track.className).toContain("motion-reduce:animate-none");
    const viewport = screen.getByTestId("ticker-viewport");
    expect(viewport.className).toContain("overflow-hidden");
    expect(viewport.className).toContain("motion-reduce:overflow-x-auto");
  });

  it("renders an unavailable state when there are no assets", () => {
    render(<Ticker assets={[]} />);
    expect(screen.getByText(/Live market data is temporarily unavailable/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /markets/i })).toHaveAttribute("href", "/markets");
  });
});
