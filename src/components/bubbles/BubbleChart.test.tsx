import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BubbleChart } from "@/components/bubbles/BubbleChart";
import { watchlistStorageKey } from "@/lib/bubbles";
import type { MarketAsset } from "@/lib/market/types";


const assets: MarketAsset[] = [
  {
    id: "bitcoin",
    rank: 1,
    symbol: "BTC",
    name: "Bitcoin",
    image: "",
    price: 100,
    change1h: 0.5,
    change24h: 2.5,
    change7d: 5,
    change30d: 10,
    marketCap: 1000,
    volume24h: 100,
  },
  {
    id: "ethereum",
    rank: 2,
    symbol: "ETH",
    name: "Ethereum",
    image: "",
    price: 50,
    change1h: -0.5,
    change24h: -1.5,
    change7d: -2,
    change30d: -3,
    marketCap: 500,
    volume24h: 800,
  },
];



describe("BubbleChart", () => {
  it("switches bubble sizing and shows the active metric", async () => {
    const user = userEvent.setup();
    render(<BubbleChart assets={assets}  />);

    expect(screen.getByRole("button", { name: "Market cap" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByText(/bubble size = Market cap/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "24h volume" }));
    expect(screen.getByRole("button", { name: "24h volume" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByText(/bubble size = 24h volume/i)).toBeInTheDocument();
  });

  it("sizes by absolute price change for the selected timeframe", async () => {
    const user = userEvent.setup();
    render(<BubbleChart assets={assets}  />);

    await user.click(screen.getByRole("button", { name: "Price change" }));
    expect(screen.getByRole("button", { name: "Price change" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByText(/bubble size = 24H price change \(absolute\)/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "1H" }));
    expect(screen.getByText(/bubble size = 1H price change \(absolute\)/i)).toBeInTheDocument();
  });

  it("fits the SVG to the measured container width", () => {
    let observerCallback: ResizeObserverCallback | null = null;
    class MockResizeObserver implements ResizeObserver {
      constructor(callback: ResizeObserverCallback) {
        observerCallback = callback;
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    }
    vi.stubGlobal("ResizeObserver", MockResizeObserver);

    render(<BubbleChart assets={assets}  />);
    const svg = screen.getByRole("group", { name: /bubbles coloured by/i });
    expect(svg).toHaveAttribute("viewBox", "0 0 800 560");

    act(() => {
      observerCallback?.(
        [{ contentRect: { width: 350 } } as ResizeObserverEntry],
        {} as ResizeObserver,
      );
    });
    expect(svg).toHaveAttribute("viewBox", "0 0 350 368");
  });

  it("hides bubble labels when dense mobile layout shrinks radii", () => {
    let observerCallback: ResizeObserverCallback | null = null;
    class MockResizeObserver implements ResizeObserver {
      constructor(callback: ResizeObserverCallback) {
        observerCallback = callback;
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    }
    vi.stubGlobal("ResizeObserver", MockResizeObserver);
    const many = Array.from({ length: 100 }, (_, index) => ({
      ...assets[0],
      id: `asset-${index}`,
      name: `Asset ${index}`,
      symbol: `A${index}`,
    }));

    const { container } = render(<BubbleChart assets={many}  />);
    act(() => {
      observerCallback?.(
        [{ contentRect: { width: 350 } } as ResizeObserverEntry],
        {} as ResizeObserver,
      );
    });
    expect(container.querySelectorAll("svg text")).toHaveLength(0);
  });

  it("selects a bubble and shows its asset panel without related news", async () => {
    const user = userEvent.setup();
    render(<BubbleChart assets={assets} />);
    await user.click(screen.getByRole("button", { name: /Bitcoin:/ }));
    const panel = screen.getByRole("complementary", { name: "Selected asset" });
    expect(within(panel).getByRole("heading", { name: "Bitcoin" })).toBeInTheDocument();
    expect(
      within(panel).queryByRole("heading", { name: "Related news" }),
    ).not.toBeInTheDocument();
    expect(
      within(panel).queryByRole("link", { name: "Related news" }),
    ).not.toBeInTheDocument();
  });

  it("persists and filters the watchlist locally", async () => {
    const user = userEvent.setup();
    localStorage.clear();
    render(<BubbleChart assets={assets}  />);

    await user.click(screen.getByRole("button", { name: /Bitcoin:/ }));
    await user.click(screen.getByRole("button", { name: "Add to watchlist" }));
    expect(JSON.parse(localStorage.getItem(watchlistStorageKey) ?? "[]")).toEqual(["bitcoin"]);

    await user.click(screen.getByRole("button", { name: /Watchlist/ }));
    expect(screen.getByText(/1 asset/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Ethereum:/ })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Remove from watchlist" }));
    expect(
      screen.getByText("Your watchlist has no assets in the current top 100."),
    ).toBeInTheDocument();
    expect(screen.getByText(/Select a bubble/i)).toBeInTheDocument();
  });

  it("shows an empty watchlist state with a way back to all assets", async () => {
    const user = userEvent.setup();
    localStorage.clear();
    render(<BubbleChart assets={assets}  />);

    await user.click(screen.getByRole("button", { name: /Watchlist/ }));
    expect(
      screen.getByText("Your watchlist has no assets in the current top 100."),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Show all assets" }));
    expect(screen.getByRole("button", { name: /Bitcoin:/ })).toBeInTheDocument();
  });

  it("preserves absent stored IDs and counts only current matches", async () => {
    localStorage.setItem(watchlistStorageKey, JSON.stringify(["old-id", "bitcoin"]));
    render(<BubbleChart assets={assets}  />);
    await waitFor(() =>
      expect(screen.getByRole("button", { name: /Watchlist/ })).toHaveTextContent("Watchlist (1)"),
    );
  });

  it("does not break when stored watchlist data is corrupt", () => {
    localStorage.setItem(watchlistStorageKey, "not-json");
    render(<BubbleChart assets={assets}  />);
    expect(screen.getByRole("button", { name: /Bitcoin:/ })).toBeInTheDocument();
  });

  it("renders when localStorage is unavailable", () => {
    const getItem = vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    const setItem = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    render(<BubbleChart assets={assets}  />);
    expect(screen.getByRole("button", { name: /Bitcoin:/ })).toBeInTheDocument();
    getItem.mockRestore();
    setItem.mockRestore();
  });

  it("clears the asset panel when a filter hides the selected asset", async () => {
    const user = userEvent.setup();
    render(<BubbleChart assets={assets}  />);
    await user.click(screen.getByRole("button", { name: /Bitcoin:/ }));
    await user.type(screen.getByRole("searchbox", { name: "Search assets" }), "ethereum");
    expect(screen.queryByRole("heading", { name: "Bitcoin" })).not.toBeInTheDocument();
    expect(screen.getByText(/Select a bubble/i)).toBeInTheDocument();
  });
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  localStorage.clear();
});
