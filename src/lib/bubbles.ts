import { hierarchy, pack } from "d3-hierarchy";
import type { HierarchyCircularNode } from "d3-hierarchy";
import { formatPercent } from "@/lib/format";
import type { MarketAsset } from "@/lib/market/types";
import type { NewsItem } from "@/lib/news/types";

export type BubbleTimeframe = "1h" | "24h" | "7d" | "30d";

export type BubbleSector = "all" | "defi" | "layer1" | "layer2";

export type BubbleSizeMetric = "marketCap" | "volume24h" | "performance";

export const bubbleTimeframes: BubbleTimeframe[] = ["1h", "24h", "7d", "30d"];

export const bubbleSizeMetrics: Array<{ value: BubbleSizeMetric; label: string }> = [
  { value: "marketCap", label: "Market cap" },
  { value: "volume24h", label: "24h volume" },
  { value: "performance", label: "Price change" },
];

export const watchlistStorageKey = "nzv:bubbles:watchlist:v1";
export const MAX_WATCHLIST_IDS = 100;

export const timeframeLabels: Record<BubbleTimeframe, string> = {
  "1h": "1H",
  "24h": "24H",
  "7d": "7D",
  "30d": "30D",
};

export const bubbleSectors: Array<{ value: BubbleSector; label: string }> = [
  { value: "all", label: "Top 100" },
  { value: "defi", label: "DeFi" },
  { value: "layer1", label: "Layer 1" },
  { value: "layer2", label: "Layer 2" },
];

export function assetChange(asset: MarketAsset, timeframe: BubbleTimeframe): number | null {
  switch (timeframe) {
    case "1h":
      return asset.change1h ?? null;
    case "24h":
      return asset.change24h;
    case "7d": {
      if (asset.change7d !== undefined && asset.change7d !== null) return asset.change7d;
      const spark = asset.sparkline7d;
      if (spark && spark.length >= 2 && spark[0] !== 0) {
        return ((spark[spark.length - 1] - spark[0]) / spark[0]) * 100;
      }
      return null;
    }
    case "30d":
      return asset.change30d ?? null;
  }
}

export function assetSizeValue(asset: MarketAsset, metric: "marketCap" | "volume24h"): number {
  return metric === "volume24h" ? asset.volume24h : asset.marketCap;
}

export function bubbleSizeValues(
  assets: MarketAsset[],
  metric: BubbleSizeMetric,
  timeframe: BubbleTimeframe,
): number[] {
  if (metric !== "performance") {
    return assets.map((asset) => assetSizeValue(asset, metric));
  }

  const changes = assets.map((asset) => {
    const change = assetChange(asset, timeframe);
    return change !== null && Number.isFinite(change) ? Math.abs(change) : null;
  });
  const knownChanges = changes.filter((change): change is number => change !== null);
  const fallback =
    knownChanges.length > 0
      ? knownChanges.reduce((sum, change) => sum + change, 0) / knownChanges.length
      : 1;

  return changes.map((change) => change ?? fallback);
}

export function computeBubbleRadii(sizes: number[], width: number, height: number): number[] {
  if (sizes.length === 0) return [];

  const sanitized = sizes.map((size) => (Number.isFinite(size) && size > 0 ? size : 0));
  const minRadius = 28;
  const shortSide = Math.min(width, height);
  const maxRadius = 0.2 * shortSide;
  const min = Math.min(...sanitized);
  const max = Math.max(...sanitized);

  let radii: number[];
  if (max === min) {
    const midpoint = (minRadius + maxRadius) / 2;
    radii = sanitized.map(() => midpoint);
  } else {
    const sorted = [...sanitized].sort((a, b) => a - b);
    const median = sorted[Math.floor(sorted.length / 2)];
    let cap = max;
    const ratio = median > 0 ? max / median : 0;
    if (median > 0 && ratio > 5) {
      cap = median + (max - median) * (Math.log(ratio) / ratio) * 7;
    }
    const sqrtMin = Math.sqrt(min);
    const sqrtCap = Math.sqrt(cap);
    radii = sanitized.map((size) => {
      const clamped = Math.min(cap, Math.max(min, size));
      const normalized = (Math.sqrt(clamped) - sqrtMin) / (sqrtCap - sqrtMin);
      return minRadius + normalized * (maxRadius - minRadius);
    });
  }

  const circleArea = Math.PI * (shortSide / 2) ** 2;
  const budgetFactor = sanitized.length > 60 ? 0.65 : sanitized.length > 20 ? 0.6 : 0.55;
  const budget = budgetFactor * circleArea;
  const totalArea = radii.reduce((sum, radius) => sum + Math.PI * radius * radius, 0);
  if (totalArea > budget && totalArea > 0) {
    const scale = Math.sqrt(budget / totalArea);
    return radii.map((radius) => radius * scale);
  }
  return radii;
}

interface PackNode {
  id?: string;
  r?: number;
  index?: number;
  children?: PackNode[];
}

export interface PackedBubble {
  id: string;
  x: number;
  y: number;
  r: number;
}

export function packBubblePositions(
  bubbles: Array<{ id: string; r: number }>,
  width: number,
  height: number,
): PackedBubble[] {
  if (bubbles.length === 0) return [];

  const prepared = bubbles.map((bubble, index) => ({
    id: bubble.id,
    r: Number.isFinite(bubble.r) && bubble.r > 0 ? bubble.r : 0,
    index,
  }));

  if (prepared.every((bubble) => bubble.r === 0)) {
    return prepared.map((bubble) => ({
      id: bubble.id,
      x: width / 2,
      y: height / 2,
      r: 0,
    }));
  }

  const root = hierarchy<PackNode>({ children: prepared })
    .sum((node) => (node.id === undefined ? 0 : (node.r ?? 0) ** 2))
    .sort((a, b) => (b.value ?? 0) - (a.value ?? 0));
  const packed = pack<PackNode>().size([width, height]).padding(3)(root);
  const leaves = packed.leaves() as HierarchyCircularNode<PackNode>[];
  const first = leaves[0];
  if (!first) return [];

  const firstDataRadius = first.data.r ?? 0;
  const factor = firstDataRadius > 0 ? first.r / firstDataRadius : 1;
  const keep = Math.min(1, factor);
  const divide = keep > 0 ? factor / keep : 1;
  const centerX = packed.x;
  const centerY = packed.y;
  const results: PackedBubble[] = [];

  for (const leaf of leaves) {
    const dataRadius = leaf.data.r ?? 0;
    const index = leaf.data.index ?? results.length;
    results[index] = {
      id: leaf.data.id ?? "",
      x: centerX + (leaf.x - centerX) / divide,
      y: centerY + (leaf.y - centerY) / divide,
      r: dataRadius * keep,
    };
  }

  return results;
}

export function parseWatchlist(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    const ids: string[] = [];
    for (const item of parsed) {
      if (typeof item !== "string") continue;
      const id = item.trim();
      if (!id || seen.has(id)) continue;
      seen.add(id);
      ids.push(id);
      if (ids.length >= MAX_WATCHLIST_IDS) break;
    }
    return ids;
  } catch {
    return [];
  }
}

export function toggleWatchlist(ids: string[], id: string): string[] {
  if (ids.includes(id)) return ids.filter((item) => item !== id);
  if (ids.length >= MAX_WATCHLIST_IDS) {
    return [...ids.slice(ids.length - MAX_WATCHLIST_IDS + 1), id];
  }
  return [...ids, id];
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function matchAssetNews(asset: MarketAsset, items: NewsItem[], limit = 3): NewsItem[] {
  const name = asset.name.trim();
  const symbol = asset.symbol.trim();
  const namePattern = name.length >= 5 ? new RegExp(`\\b${escapeRegExp(name)}\\b`, "i") : null;
  const symbolPattern = symbol.length >= 3 ? new RegExp(`\\b${escapeRegExp(symbol)}\\b`) : null;

  return items
    .filter((item) => {
      const text = `${item.title} ${item.excerpt}`;
      return Boolean((namePattern && namePattern.test(text)) || (symbolPattern && symbolPattern.test(text)));
    })
    .slice(0, limit);
}

export function buildAssetAssistantPrompt(
  asset: MarketAsset,
  timeframe: BubbleTimeframe,
  change: number | null,
): string {
  const hasChange = change !== null && Number.isFinite(change);
  const move = hasChange ? ` It changed ${formatPercent(change)} over ${timeframeLabels[timeframe]}.` : "";
  return `What general factors can influence ${asset.name} (${asset.symbol}) price?${move} Explain general crypto market factors only. Do not claim a specific cause or give financial advice.`;
}

const POSITIVE = "#22C55E";
const NEGATIVE = "#F43F5E";
const NEUTRAL = "#64748B";

function hexToRgba(hex: string, alpha: number): string {
  const value = hex.replace("#", "");
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(2)})`;
}

export function bubbleFill(change: number | null): string {
  if (change === null || !Number.isFinite(change)) return hexToRgba(NEUTRAL, 0.8);
  const intensity = Math.min(Math.abs(change), 10) / 10;
  const alpha = 0.62 + intensity * 0.38;
  return hexToRgba(change >= 0 ? POSITIVE : NEGATIVE, alpha);
}

export function filterBubbleAssets(
  assets: MarketAsset[],
  {
    sector = "all",
    query = "",
    sectorMap,
    watchlistOnly = false,
    watchlistIds = [],
  }: {
    sector?: BubbleSector;
    query?: string;
    sectorMap?: Partial<Record<BubbleSector, string[]>>;
    watchlistOnly?: boolean;
    watchlistIds?: string[];
  } = {},
): MarketAsset[] {
  const lowered = query.trim().toLowerCase();
  const ids = sector === "all" ? null : new Set(sectorMap?.[sector] ?? []);
  const watched = watchlistOnly ? new Set(watchlistIds) : null;
  return assets.filter((asset) => {
    if (ids && !ids.has(asset.id)) return false;
    if (watched && !watched.has(asset.id)) return false;
    if (!lowered) return true;
    return `${asset.name} ${asset.symbol}`.toLowerCase().includes(lowered);
  });
}
