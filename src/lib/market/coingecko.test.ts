import { afterEach, describe, expect, it } from "vitest";
import {
  getMarketSnapshot,
  parseGlobalMarket,
  parseMarketAssets,
  selectTopGainers,
  selectTopLosers,
  topByMarketCap,
} from "@/lib/market/coingecko";
import type { MarketAsset } from "@/lib/market/types";

const MARKETS = [
  {
    id: "bitcoin", symbol: "btc", name: "Bitcoin",
    image: "https://coin-images.coingecko.com/btc.png",
    current_price: 45277, market_cap: 900000000000, market_cap_rank: 1,
    total_volume: 30000000000, price_change_percentage_24h: 1.5,
    sparkline_in_7d: { price: [1, 2, 3] },
  },
  {
    id: "ethereum", symbol: "eth", name: "Ethereum",
    image: "https://coin-images.coingecko.com/eth.png",
    current_price: 1476.34, market_cap: 180000000000, market_cap_rank: 2,
    total_volume: 12000000000, price_change_percentage_24h: -2.25,
  },
  { id: "broken" },
];

const GLOBAL = {
  data: {
    total_market_cap: { usd: 2400000000000 },
    total_volume: { usd: 95000000000 },
    market_cap_percentage: { btc: 58.4 },
    market_cap_change_percentage_24h_usd: -0.42,
    updated_at: 1766430000,
  },
};

function asset(id: string, rank: number, change24h: number | null): MarketAsset {
  return { id, rank, symbol: id.toUpperCase(), name: id, image: "", price: 1, change24h, marketCap: 1, volume24h: 1 };
}

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

const originalKey = process.env.COINGECKO_API_KEY;
afterEach(() => {
  if (originalKey === undefined) delete process.env.COINGECKO_API_KEY;
  else process.env.COINGECKO_API_KEY = originalKey;
});

describe("parseMarketAssets", () => {
  it("maps valid items, uppercases symbols and skips malformed items", () => {
    const assets = parseMarketAssets(MARKETS);
    expect(assets).toHaveLength(2);
    expect(assets[0]).toMatchObject({ id: "bitcoin", symbol: "BTC", rank: 1, price: 45277, change24h: 1.5, sparkline7d: [1, 2, 3] });
    expect(assets[1]).toMatchObject({ id: "ethereum", symbol: "ETH", change24h: -2.25 });
    expect(parseMarketAssets({ nope: true })).toEqual([]);
  });
});

describe("parseGlobalMarket", () => {
  it("maps global stats and updated timestamp", () => {
    expect(parseGlobalMarket(GLOBAL)).toEqual({
      totalMarketCapUsd: 2400000000000,
      totalVolume24hUsd: 95000000000,
      btcDominancePct: 58.4,
      marketCapChange24hPct: -0.42,
      updatedAt: new Date(1766430000 * 1000).toISOString(),
    });
    expect(parseGlobalMarket({ data: { nope: true } })).toBeNull();
  });
  it("returns null for out-of-range timestamps", () => {
    const outOfRange = {
      ...GLOBAL,
      data: { ...GLOBAL.data, updated_at: 1e40 },
    };
    expect(parseGlobalMarket(outOfRange)).toBeNull();
  });
});

describe("selection helpers", () => {
  it("sorts top assets by rank and limits count", () => {
    const ranked = [asset("b", 2, 1), asset("c", 3, 1), asset("a", 1, 1)];
    expect(topByMarketCap(ranked, 2).map((a) => a.id)).toEqual(["a", "b"]);
  });
  it("excludes null changes and orders gainers/losers without mutating input", () => {
    const assets = [asset("a", 1, 1), asset("b", 2, null), asset("c", 3, 5), asset("d", 4, -2), asset("e", 5, 3)];
    expect(selectTopGainers(assets, 2).map((a) => a.id)).toEqual(["c", "e"]);
    expect(selectTopLosers(assets, 2).map((a) => a.id)).toEqual(["d", "a"]);
    expect(assets.map((a) => a.id)).toEqual(["a", "b", "c", "d", "e"]);
  });
});

describe("getMarketSnapshot", () => {
  it("combines markets and global data", async () => {
    const fetchImpl = (async (input: RequestInfo | URL) =>
      jsonResponse(String(input).includes("/global") ? GLOBAL : MARKETS)) as typeof fetch;
    const snapshot = await getMarketSnapshot(fetchImpl);
    expect(snapshot?.topAssets).toHaveLength(2);
    expect(snapshot?.topGainers[0].id).toBe("bitcoin");
    expect(snapshot?.topLosers[0].id).toBe("ethereum");
    expect(snapshot?.global?.btcDominancePct).toBe(58.4);
    expect(typeof snapshot?.fetchedAt).toBe("string");
  });
  it("returns null when markets fail or are empty", async () => {
    const failing = (async () => jsonResponse({}, 500)) as typeof fetch;
    await expect(getMarketSnapshot(failing)).resolves.toBeNull();
    const empty = (async (input: RequestInfo | URL) =>
      jsonResponse(String(input).includes("/global") ? GLOBAL : [])) as typeof fetch;
    await expect(getMarketSnapshot(empty)).resolves.toBeNull();
  });
  it("keeps assets when global fails", async () => {
    const fetchImpl = (async (input: RequestInfo | URL) =>
      jsonResponse(String(input).includes("/global") ? { nope: true } : MARKETS)) as typeof fetch;
    const snapshot = await getMarketSnapshot(fetchImpl);
    expect(snapshot?.topAssets).toHaveLength(2);
    expect(snapshot?.global).toBeNull();
  });
  it("keeps assets when global timestamp is out of range", async () => {
    const outOfRange = { ...GLOBAL, data: { ...GLOBAL.data, updated_at: 1e40 } };
    const fetchImpl = (async (input: RequestInfo | URL) =>
      jsonResponse(String(input).includes("/global") ? outOfRange : MARKETS)) as typeof fetch;
    const snapshot = await getMarketSnapshot(fetchImpl);
    expect(snapshot?.topAssets).toHaveLength(2);
    expect(snapshot?.global).toBeNull();
  });
  it("sends demo API key header only when env is set", async () => {
    const seen: Array<HeadersInit | undefined> = [];
    const fetchImpl = (async (_input: RequestInfo | URL, init?: RequestInit) => {
      seen.push(init?.headers);
      return jsonResponse(MARKETS);
    }) as typeof fetch;
    process.env.COINGECKO_API_KEY = "demo-key";
    await getMarketSnapshot(fetchImpl);
    expect(new Headers(seen[0]).get("x-cg-demo-api-key")).toBe("demo-key");
    delete process.env.COINGECKO_API_KEY;
    seen.length = 0;
    await getMarketSnapshot(fetchImpl);
    expect(new Headers(seen[0]).get("x-cg-demo-api-key")).toBeNull();
  });
});
