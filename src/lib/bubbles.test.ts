import { describe, expect, it } from "vitest";
import {
  MAX_WATCHLIST_IDS,
  assetChange,
  assetSizeValue,
  bubbleFill,
  bubbleSizeValues,
  buildAssetAssistantPrompt,
  computeBubbleRadii,
  filterBubbleAssets,
  matchAssetNews,
  packBubblePositions,
  parseWatchlist,
  toggleWatchlist,
} from "@/lib/bubbles";
import type { MarketAsset } from "@/lib/market/types";
import type { NewsItem } from "@/lib/news/types";

const mk = (id: string, name: string, symbol: string, extra: Partial<MarketAsset> = {}): MarketAsset => ({
  id,
  rank: 1,
  symbol,
  name,
  image: "",
  price: 100,
  change24h: 1,
  marketCap: 1000,
  volume24h: 100,
  ...extra,
});

describe("assetChange", () => {
  it("reads each timeframe and falls back to the sparkline for 7d", () => {
    const asset = mk("bitcoin", "Bitcoin", "BTC", {
      change1h: -0.5,
      change24h: 2,
      change30d: 10,
      sparkline7d: [100, 150],
    });
    expect(assetChange(asset, "1h")).toBe(-0.5);
    expect(assetChange(asset, "24h")).toBe(2);
    expect(assetChange(asset, "7d")).toBe(50);
    expect(assetChange(asset, "30d")).toBe(10);
    expect(assetChange(mk("x", "X", "X"), "7d")).toBeNull();
  });
});

describe("bubbleFill", () => {
  it("uses green for gains, red for losses and grey for unknown", () => {
    expect(bubbleFill(5)).toContain("34, 197, 94");
    expect(bubbleFill(-5)).toContain("244, 63, 94");
    expect(bubbleFill(null)).toContain("100, 116, 139");
  });
  it("scales opacity with magnitude and caps it", () => {
    expect(bubbleFill(0)).toBe("rgba(34, 197, 94, 0.62)");
    const small = bubbleFill(1);
    const large = bubbleFill(10);
    const capped = bubbleFill(50);
    expect(small).not.toBe(large);
    expect(large).toBe(capped);
  });
});

describe("filterBubbleAssets", () => {
  const assets = [
    mk("bitcoin", "Bitcoin", "BTC"),
    mk("uniswap", "Uniswap", "UNI"),
    mk("arbitrum", "Arbitrum", "ARB"),
  ];
  const sectorMap = { defi: ["uniswap"], layer2: ["arbitrum"] };

  it("filters by sector and search query", () => {
    expect(filterBubbleAssets(assets, { sectorMap }).map((a) => a.id)).toHaveLength(3);
    expect(filterBubbleAssets(assets, { sector: "defi", sectorMap }).map((a) => a.id)).toEqual(["uniswap"]);
    expect(filterBubbleAssets(assets, { query: "btc" }).map((a) => a.id)).toEqual(["bitcoin"]);
    expect(filterBubbleAssets(assets, { query: "uni", sector: "layer2", sectorMap })).toEqual([]);
  });

  it("filters to current watchlist IDs when requested", () => {
    expect(
      filterBubbleAssets(assets, { watchlistOnly: true, watchlistIds: ["bitcoin", "old-id"] }).map(
        (a) => a.id,
      ),
    ).toEqual(["bitcoin"]);
    expect(filterBubbleAssets(assets, { watchlistOnly: true, watchlistIds: [] })).toEqual([]);
    expect(
      filterBubbleAssets(assets, { watchlistOnly: false, watchlistIds: [] }).map((a) => a.id),
    ).toHaveLength(3);
  });
});

describe("assetSizeValue", () => {
  it("returns market cap or 24h volume for the selected bubble size", () => {
    const asset = mk("bitcoin", "Bitcoin", "BTC", { marketCap: 1200, volume24h: 340 });
    expect(assetSizeValue(asset, "marketCap")).toBe(1200);
    expect(assetSizeValue(asset, "volume24h")).toBe(340);
  });
});

describe("bubbleSizeValues", () => {
  it("uses absolute performance with mean fallback for unknown changes", () => {
    const assets = [
      mk("a", "A", "A", { change1h: 2 }),
      mk("b", "B", "B", { change1h: -6 }),
      mk("c", "C", "C", { change1h: null }),
    ];
    expect(bubbleSizeValues(assets, "performance", "1h")).toEqual([2, 6, 4]);
    expect(bubbleSizeValues(assets, "marketCap", "1h")).toEqual([1000, 1000, 1000]);
    expect(bubbleSizeValues(assets, "volume24h", "1h")).toEqual([100, 100, 100]);
  });

  it("uses 1 when no change is known", () => {
    const assets = [
      mk("a", "A", "A", { change1h: null }),
      mk("b", "B", "B", { change1h: null }),
    ];
    expect(bubbleSizeValues(assets, "performance", "1h")).toEqual([1, 1]);
  });
});

describe("computeBubbleRadii", () => {
  it("caps outliers and clamps to 28..112 on an 800x560 chart", () => {
    const radii = computeBubbleRadii([1, 10, 1000], 800, 560);
    const cappedMax = 10 + (1000 - 10) * (Math.log(100) / 100) * 7;
    const expectedMedian =
      28 + ((Math.sqrt(10) - 1) / (Math.sqrt(cappedMax) - 1)) * (112 - 28);
    expect(radii[0]).toBeCloseTo(28, 5);
    expect(radii[1]).toBeCloseTo(expectedMedian, 5);
    expect(radii[2]).toBeCloseTo(112, 5);
  });

  it("maps equal sizes to the radius midpoint", () => {
    expect(computeBubbleRadii([5, 5, 5], 800, 560)).toEqual([70, 70, 70]);
  });

  it("applies the 65% circle area budget for 100 bubbles", () => {
    const radii = computeBubbleRadii(Array.from({ length: 100 }, () => 5), 800, 560);
    const budget = 0.65 * Math.PI * (560 / 2) ** 2;
    const expected = Math.sqrt(budget / (100 * Math.PI));
    expect(radii.every((r) => Math.abs(r - expected) < 1e-6)).toBe(true);
    expect(radii.every((r) => r < 28)).toBe(true);
  });

  it("sanitizes zero, negative and non-finite sizes", () => {
    const radii = computeBubbleRadii([100, 0, -5, Number.NaN], 800, 560);
    expect(radii).toHaveLength(4);
    expect(radii.every((r) => Number.isFinite(r) && r >= 28 && r <= 112)).toBe(true);
  });
});

function expectValidPacking(
  points: Array<{ x: number; y: number; r: number }>,
  width: number,
  height: number,
) {
  for (const point of points) {
    expect(point.x - point.r).toBeGreaterThanOrEqual(-0.01);
    expect(point.x + point.r).toBeLessThanOrEqual(width + 0.01);
    expect(point.y - point.r).toBeGreaterThanOrEqual(-0.01);
    expect(point.y + point.r).toBeLessThanOrEqual(height + 0.01);
  }
  for (let i = 0; i < points.length; i += 1) {
    for (let j = i + 1; j < points.length; j += 1) {
      const gap =
        Math.hypot(points[i].x - points[j].x, points[i].y - points[j].y) -
        points[i].r -
        points[j].r;
      expect(gap).toBeGreaterThanOrEqual(-0.01);
    }
  }
}

describe("packBubblePositions", () => {
  it("returns an empty list for no bubbles", () => {
    expect(packBubblePositions([], 800, 560)).toEqual([]);
  });

  it("centres a single bubble", () => {
    const [bubble] = packBubblePositions([{ id: "one", r: 70 }], 800, 560);
    expect(bubble.id).toBe("one");
    expect(bubble.r).toBe(70);
    expect(bubble.x).toBeCloseTo(400, 1);
    expect(bubble.y).toBeCloseTo(280, 1);
  });

  it("keeps 100 bubbles inside and non-overlapping on desktop and mobile", () => {
    for (const [width, height] of [
      [800, 560],
      [350, 368],
    ]) {
      const sizes = Array.from({ length: 100 }, (_, i) => 10000 / (i + 1));
      const radii = computeBubbleRadii(sizes, width, height);
      const input = radii.map((r, i) => ({ id: `asset-${i}`, r }));
      const packed = packBubblePositions(input, width, height);
      expect(packed.map((p) => p.id)).toEqual(input.map((p) => p.id));
      expectValidPacking(packed, width, height);
      expect(packed.every((p, i) => p.r <= radii[i] + 1e-9)).toBe(true);
    }
  });

  it("returns finite radii when inputs have no usable size", () => {
    const packed = packBubblePositions(
      [
        { id: "zero", r: 0 },
        { id: "negative", r: -5 },
        { id: "nan", r: Number.NaN },
      ],
      800,
      560,
    );
    expect(packed.map((p) => p.id)).toEqual(["zero", "negative", "nan"]);
    expect(
      packed.every(
        (p) => Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.r) && p.r >= 0,
      ),
    ).toBe(true);
  });
});

describe("watchlist helpers", () => {
  it("parses watchlist storage defensively and caps it at 100 IDs", () => {
    expect(parseWatchlist(null)).toEqual([]);
    expect(parseWatchlist("not json")).toEqual([]);
    expect(parseWatchlist(JSON.stringify({ ids: ["bitcoin"] }))).toEqual([]);
    expect(parseWatchlist(JSON.stringify(["bitcoin", "ethereum", "bitcoin", 4, "  "]))).toEqual([
      "bitcoin",
      "ethereum",
    ]);
    const many = Array.from({ length: MAX_WATCHLIST_IDS + 5 }, (_, index) => `id-${index}`);
    expect(parseWatchlist(JSON.stringify(many))).toHaveLength(MAX_WATCHLIST_IDS);
  });

  it("toggles watchlist IDs, preserves absent IDs and evicts the oldest only past the cap", () => {
    expect(toggleWatchlist(["bitcoin", "old-id"], "ethereum")).toEqual([
      "bitcoin",
      "old-id",
      "ethereum",
    ]);
    expect(toggleWatchlist(["bitcoin", "ethereum"], "bitcoin")).toEqual(["ethereum"]);
    const full = Array.from({ length: MAX_WATCHLIST_IDS }, (_, index) => `id-${index}`);
    expect(toggleWatchlist(full, "new-id")).toEqual([...full.slice(1), "new-id"]);
  });
});

describe("matchAssetNews", () => {
  const news = (title: string, excerpt = ""): NewsItem => ({
    id: title,
    title,
    excerpt,
    link: "https://example.com/story",
    source: "Test Source",
    publishedAt: null,
    categories: [],
  });

  it("matches related news conservatively by name or uppercase ticker and caps results", () => {
    const bitcoin = mk("bitcoin", "Bitcoin", "BTC");
    const items = [
      news("Bitcoin rally continues"),
      news("Analysts watch BTC"),
      news("Bitcoin miners expand"),
      news("Bitcoin etf update"),
      news("Ethereum upgrade"),
      news("Someone writes one word"),
    ];
    expect(matchAssetNews(bitcoin, items, 3).map((item) => item.title)).toEqual([
      "Bitcoin rally continues",
      "Analysts watch BTC",
      "Bitcoin miners expand",
    ]);
    expect(matchAssetNews(mk("one", "One", "ONE"), items)).toEqual([]);
  });
});

describe("buildAssetAssistantPrompt", () => {
  it("builds an educational assistant prompt with and without a move", () => {
    const bitcoin = mk("bitcoin", "Bitcoin", "BTC");
    expect(buildAssetAssistantPrompt(bitcoin, "24h", 2.345)).toBe(
      "What general factors can influence Bitcoin (BTC) price? It changed +2.35% over 24H. Explain general crypto market factors only. Do not claim a specific cause or give financial advice.",
    );
    expect(buildAssetAssistantPrompt(bitcoin, "7d", null)).toBe(
      "What general factors can influence Bitcoin (BTC) price? Explain general crypto market factors only. Do not claim a specific cause or give financial advice.",
    );
  });
});
