import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AssetPanel } from "@/components/bubbles/AssetPanel";
import { ASSISTANT_PROMPT_EVENT } from "@/lib/chat/events";
import { buildAssetAssistantPrompt } from "@/lib/bubbles";
import type { MarketAsset } from "@/lib/market/types";

const bitcoin: MarketAsset = {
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
  volume24h: 500,
};

describe("AssetPanel", () => {
  it("prompts for a selection when no asset is selected", () => {
    render(
      <AssetPanel
        asset={null}
        timeframe="24h"
        change={null}
        isWatched={false}
        onToggleWatchlist={vi.fn()}
      />,
    );
    expect(screen.getByText(/Select a bubble/i)).toBeInTheDocument();
  });

  it("renders asset details, links and watchlist control", async () => {
    const onToggle = vi.fn();
    const user = userEvent.setup();
    render(
      <AssetPanel
        asset={bitcoin}
        timeframe="24h"
        change={2.5}

        isWatched={false}
        onToggleWatchlist={onToggle}
      />,
    );

    expect(screen.getByRole("heading", { name: "Bitcoin" })).toBeInTheDocument();
    expect(screen.getByText(/Rank #1/)).toBeInTheDocument();
    expect(screen.getByText("$100.00")).toBeInTheDocument();
    expect(screen.getByText("+2.50%")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Open market page/i })).toHaveAttribute(
      "href",
      "/markets/bitcoin",
    );

    await user.click(screen.getByRole("button", { name: "Add to watchlist" }));
    expect(onToggle).toHaveBeenCalledWith("bitcoin");
  });

  it("shows watched state and emits a pre-filled assistant prompt", async () => {
    const user = userEvent.setup();
    const prompts: string[] = [];
    const listener = (event: Event) => {
      prompts.push((event as CustomEvent<{ prompt: string }>).detail.prompt);
    };
    window.addEventListener(ASSISTANT_PROMPT_EVENT, listener);

    try {
      render(
        <AssetPanel
          asset={bitcoin}
          timeframe="24h"
          change={2.5}
          isWatched
          onToggleWatchlist={vi.fn()}
        />,
      );

      expect(screen.getByRole("button", { name: "Remove from watchlist" })).toHaveAttribute(
        "aria-pressed",
        "true",
      );
      await user.click(screen.getByRole("button", { name: "Ask NZVEDAZ Assistant" }));
      expect(prompts).toEqual([buildAssetAssistantPrompt(bitcoin, "24h", 2.5)]);
    } finally {
      window.removeEventListener(ASSISTANT_PROMPT_EVENT, listener);
    }
  });

});
