import { z } from "zod";
import type { GlobalMarket, MarketAsset, MarketSnapshot } from "./types";

const BASE_URL = "https://api.coingecko.com/api/v3";

const marketAssetSchema = z.object({
  id: z.string(),
  symbol: z.string(),
  name: z.string(),
  image: z.string(),
  current_price: z.number(),
  market_cap: z.number(),
  market_cap_rank: z.number(),
  total_volume: z.number(),
  price_change_percentage_24h: z.number().nullable().optional(),
  price_change_percentage_1h_in_currency: z.number().nullable().optional(),
  price_change_percentage_7d_in_currency: z.number().nullable().optional(),
  price_change_percentage_30d_in_currency: z.number().nullable().optional(),
  sparkline_in_7d: z.object({ price: z.array(z.number()) }).optional(),
});

const globalMarketSchema = z.object({
  data: z.object({
    total_market_cap: z.object({ usd: z.number() }),
    total_volume: z.object({ usd: z.number() }),
    market_cap_percentage: z.object({ btc: z.number() }),
    market_cap_change_percentage_24h_usd: z.number(),
    updated_at: z
      .number()
      .refine(
        (value) => Number.isFinite(value) && Math.abs(value * 1000) <= 8.64e15,
      ),
  }),
});

export function parseMarketAssets(payload: unknown): MarketAsset[] {
  if (!Array.isArray(payload)) return [];
  const assets: MarketAsset[] = [];
  for (const item of payload) {
    const parsed = marketAssetSchema.safeParse(item);
    if (!parsed.success) continue;
    const raw = parsed.data;
    assets.push({
      id: raw.id,
      rank: raw.market_cap_rank,
      symbol: raw.symbol.toUpperCase(),
      name: raw.name,
      image: raw.image,
      price: raw.current_price,
      change24h: raw.price_change_percentage_24h ?? null,
      change1h: raw.price_change_percentage_1h_in_currency ?? null,
      change7d: raw.price_change_percentage_7d_in_currency ?? null,
      change30d: raw.price_change_percentage_30d_in_currency ?? null,
      marketCap: raw.market_cap,
      volume24h: raw.total_volume,
      ...(raw.sparkline_in_7d ? { sparkline7d: raw.sparkline_in_7d.price } : {}),
    });
  }
  return assets.sort((a, b) => a.rank - b.rank);
}

export function parseGlobalMarket(payload: unknown): GlobalMarket | null {
  const parsed = globalMarketSchema.safeParse(payload);
  if (!parsed.success) return null;
  const data = parsed.data.data;
  return {
    totalMarketCapUsd: data.total_market_cap.usd,
    totalVolume24hUsd: data.total_volume.usd,
    btcDominancePct: data.market_cap_percentage.btc,
    marketCapChange24hPct: data.market_cap_change_percentage_24h_usd,
    updatedAt: new Date(data.updated_at * 1000).toISOString(),
  };
}

export function topByMarketCap(assets: MarketAsset[], count = 10): MarketAsset[] {
  return [...assets].sort((a, b) => a.rank - b.rank).slice(0, count);
}

export function selectTopGainers(assets: MarketAsset[], count = 4): MarketAsset[] {
  return assets
    .filter((asset) => asset.change24h !== null)
    .sort((a, b) => (b.change24h as number) - (a.change24h as number))
    .slice(0, count);
}

export function selectTopLosers(assets: MarketAsset[], count = 4): MarketAsset[] {
  return assets
    .filter((asset) => asset.change24h !== null)
    .sort((a, b) => (a.change24h as number) - (b.change24h as number))
    .slice(0, count);
}

async function fetchJson(
  fetchImpl: typeof fetch,
  url: string,
  init: RequestInit,
): Promise<unknown> {
  const response = await fetchImpl(url, init);
  if (!response.ok) return null;
  return response.json();
}

export async function getMarketSnapshot(
  fetchImpl: typeof fetch = fetch,
): Promise<MarketSnapshot | null> {
  const headers: Record<string, string> = { accept: "application/json" };
  const apiKey = process.env.COINGECKO_API_KEY?.trim();
  if (apiKey) headers["x-cg-demo-api-key"] = apiKey;

  const marketsUrl = `${BASE_URL}/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=100&page=1&price_change_percentage=1h,24h,7d,30d&sparkline=true`;
  const globalUrl = `${BASE_URL}/global`;
  const init = { headers, next: { revalidate: 60 } } as RequestInit & {
    next: { revalidate: number };
  };

  const [marketsResult, globalResult] = await Promise.allSettled([
    fetchJson(fetchImpl, marketsUrl, init),
    fetchJson(fetchImpl, globalUrl, init),
  ]);

  const marketsPayload = marketsResult.status === "fulfilled" ? marketsResult.value : null;
  const globalPayload = globalResult.status === "fulfilled" ? globalResult.value : null;

  const assets = parseMarketAssets(marketsPayload);
  if (assets.length === 0) return null;

  return {
    topAssets: assets,
    topGainers: selectTopGainers(assets),
    topLosers: selectTopLosers(assets),
    global: parseGlobalMarket(globalPayload),
    fetchedAt: new Date().toISOString(),
  };
}
