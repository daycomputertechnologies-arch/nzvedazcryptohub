"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Search, Star } from "lucide-react";
import { AssetPanel } from "@/components/bubbles/AssetPanel";
import { bubbleSectorMap } from "@/content/bubbleSectors";
import {
  assetChange,
  bubbleFill,
  bubbleSectors,
  bubbleSizeMetrics,
  bubbleSizeValues,
  bubbleTimeframes,
  computeBubbleRadii,
  filterBubbleAssets,
  packBubblePositions,
  parseWatchlist,
  timeframeLabels,
  toggleWatchlist,
  watchlistStorageKey,
  type BubbleSector,
  type BubbleSizeMetric,
  type BubbleTimeframe,
} from "@/lib/bubbles";
import type { MarketAsset } from "@/lib/market/types";
import { formatCompactUsd, formatPercent, formatPrice } from "@/lib/format";
import type { NewsItem } from "@/lib/news/types";
import { cn } from "@/lib/utils";

const DEFAULT_CHART_WIDTH = 800;
const MIN_CHART_WIDTH = 280;
const MAX_CHART_WIDTH = 1248;
const DESKTOP_CHART_HEIGHT = 560;
const MIN_MOBILE_HEIGHT = 360;

const focusRingClasses =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2 focus-visible:ring-offset-bg";

function chartHeightForWidth(width: number): number {
  if (width >= 640) return DESKTOP_CHART_HEIGHT;
  return Math.min(
    DESKTOP_CHART_HEIGHT,
    Math.max(MIN_MOBILE_HEIGHT, Math.round(width * 1.05)),
  );
}

export function BubbleChart({
  assets,
}: {
  assets: MarketAsset[];
}) {
  const [timeframe, setTimeframe] = useState<BubbleTimeframe>("24h");
  const [sector, setSector] = useState<BubbleSector>("all");
  const [sizeMetric, setSizeMetric] = useState<BubbleSizeMetric>("marketCap");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [watchlistOnly, setWatchlistOnly] = useState(false);
  const [watchlistIds, setWatchlistIds] = useState<string[]>([]);
  const [watchlistLoaded, setWatchlistLoaded] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [chartWidth, setChartWidth] = useState(DEFAULT_CHART_WIDTH);
  const chartHeight = chartHeightForWidth(chartWidth);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const measure = (rawWidth: number) => {
      if (!Number.isFinite(rawWidth) || rawWidth <= 0) return;
      setChartWidth(
        Math.round(Math.min(MAX_CHART_WIDTH, Math.max(MIN_CHART_WIDTH, rawWidth))),
      );
    };

    measure(container.getBoundingClientRect().width);

    if (typeof ResizeObserver === "undefined") return;

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) measure(entry.contentRect.width);
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, [assets.length]);

  useEffect(() => {
    let stored: string[] = [];
    try {
      stored = parseWatchlist(window.localStorage.getItem(watchlistStorageKey));
    } catch {
      stored = [];
    }
    setTimeout(() => {
      setWatchlistIds(stored);
      setWatchlistLoaded(true);
    }, 0);
  }, []);

  useEffect(() => {
    if (!watchlistLoaded) return;
    try {
      window.localStorage.setItem(watchlistStorageKey, JSON.stringify(watchlistIds));
    } catch {
      return;
    }
  }, [watchlistIds, watchlistLoaded]);

  const currentWatchlistIds = useMemo(() => {
    const currentIds = new Set(assets.map((asset) => asset.id));
    return watchlistIds.filter((id) => currentIds.has(id));
  }, [assets, watchlistIds]);

  const filtered = useMemo(
    () =>
      filterBubbleAssets(assets, {
        sector,
        query,
        sectorMap: bubbleSectorMap,
        watchlistOnly,
        watchlistIds: currentWatchlistIds,
      }),
    [assets, sector, query, watchlistOnly, currentWatchlistIds],
  );

  const sizeValues = useMemo(
    () => bubbleSizeValues(filtered, sizeMetric, timeframe),
    [filtered, sizeMetric, timeframe],
  );
  const radii = useMemo(
    () => computeBubbleRadii(sizeValues, chartWidth, chartHeight),
    [sizeValues, chartWidth, chartHeight],
  );
  const nodes = useMemo(() => {
    if (filtered.length === 0) return [];

    const packed = packBubblePositions(
      filtered.map((asset, index) => ({ id: asset.id, r: radii[index] ?? 0 })),
      chartWidth,
      chartHeight,
    );
    const byId = new Map(packed.map((bubble) => [bubble.id, bubble]));

    return filtered.flatMap((asset) => {
      const bubble = byId.get(asset.id);
      if (!bubble) return [];
      return [
        {
          asset,
          x: bubble.x,
          y: bubble.y,
          r: bubble.r,
          change: assetChange(asset, timeframe),
        },
      ];
    });
  }, [filtered, radii, chartWidth, chartHeight, timeframe]);

  // ---- 3. Selected bubble ----
  const selected = filtered.find((asset) => asset.id === selectedId) ?? null;
  const emptyWatchlist = watchlistOnly && currentWatchlistIds.length === 0;
  const selectedChange = selected ? assetChange(selected, timeframe) : null;
  const sizeLabel =
    bubbleSizeMetrics.find((metric) => metric.value === sizeMetric)?.label ?? "Market cap";
  const sizeSummary =
    sizeMetric === "performance"
      ? `${timeframeLabels[timeframe]} price change (absolute)`
      : sizeLabel;

  function toggleWatched(assetId: string) {
    setWatchlistIds((ids) => toggleWatchlist(ids, assetId));
  }

  if (assets.length === 0) {
    return (
      <div className="rounded-2xl border border-border bg-surface/70 p-6">
        <p role="status" className="text-sm text-text-secondary">
          Live market data is temporarily unavailable, so the bubble view cannot be drawn.
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-col gap-4">
        <div className="flex-nowrap items-center gap-2">
          <span className="text-xs font-medium uppercase tracking-[0.18em] text-text-muted">
            Size
          </span>
          {bubbleSizeMetrics.map((metric) => (
            <button
              key={metric.value}
              type="button"
              aria-pressed={sizeMetric === metric.value}
              onClick={() => setSizeMetric(metric.value)}
              className={cn(
                "inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-medium transition",
                sizeMetric === metric.value
                  ? "border-brand-teal/60 bg-brand-teal/15 text-text"
                  : "border-border bg-surface/70 text-text-secondary hover:text-text",
                focusRingClasses,
              )}
            >
              {metric.label}
            </button>
          ))}
        </div>

        <div className="flex-nowrap items-center gap-2">
          <span className="text-xs font-medium uppercase tracking-[0.18em] text-text-muted">
            Change
          </span>
          {bubbleTimeframes.map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={timeframe === value}
              onClick={() => setTimeframe(value)}
              className={cn(
                "inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-medium transition",
                timeframe === value
                  ? "border-brand-blue/60 bg-brand-blue/15 text-text"
                  : "border-border bg-surface/70 text-text-secondary hover:text-text",
                focusRingClasses,
              )}
            >
              {timeframeLabels[value]}
            </button>
          ))}
        </div>

        <div className="flex-nowrap items-center gap-2">
          <span className="text-xs font-medium uppercase tracking-[0.18em] text-text-muted">
            Sector
          </span>
          {bubbleSectors.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              aria-pressed={sector === value}
              onClick={() => setSector(value)}
              className={cn(
                "inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-medium transition",
                sector === value
                  ? "border-brand-teal/60 bg-brand-teal/15 text-text"
                  : "border-border bg-surface/70 text-text-secondary hover:text-text",
                focusRingClasses,
              )}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-pressed={watchlistOnly}
              onClick={() => setWatchlistOnly((active) => !active)}
              className={cn(
                "inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-medium transition",
                watchlistOnly
                  ? "border-brand-teal/60 bg-brand-teal/15 text-text"
                  : "border-border bg-surface/70 text-text-secondary hover:text-text",
                focusRingClasses,
              )}
            >
              <Star aria-hidden="true" className="h-4 w-4" />
              {watchlistLoaded ? `Watchlist (${currentWatchlistIds.length})` : "Watchlist"}
            </button>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="bubble-search" className="sr-only">
              Search assets
            </label>
            <div className="relative">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted"
              />
              <input
                id="bubble-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search asset"
                className={cn(
                  "min-h-11 w-full rounded-xl border border-border bg-surface pl-9 pr-4 text-sm text-text placeholder:text-text-muted sm:w-56",
                  focusRingClasses,
                )}
              />
            </div>
          </div>
        </div>
      </div>

      <p className="mt-4 text-xs text-text-muted">
        {filtered.length} asset{filtered.length === 1 ? "" : "s"} · bubble size = {sizeSummary} ·
        colour = {timeframeLabels[timeframe]} change
      </p>
      {sizeMetric === "performance" ? (
        <p className="mt-1 text-xs text-text-muted">
          Bubble size uses the absolute {timeframeLabels[timeframe]} move; colour shows gain or loss.
        </p>
      ) : null}
      <p className="mt-1 text-xs text-text-muted">
        Colour: red = loss, grey = unknown, green = gain. Stronger colour means a larger move.
      </p>

      <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="rounded-2xl border border-border bg-surface/70 p-3 sm:p-4">
          <div ref={containerRef} className="w-full">
            {nodes.length === 0 ? (
              emptyWatchlist ? (
                <div className="p-6">
                  <p role="status" className="text-sm text-text-secondary">
                    Your watchlist has no assets in the current top 100.
                  </p>
                  <button
                    type="button"
                    onClick={() => setWatchlistOnly(false)}
                    className={cn(
                      "mt-4 inline-flex min-h-11 items-center rounded-xl border border-border bg-surface px-4 text-sm font-medium text-text transition hover:bg-surface-2",
                      focusRingClasses,
                    )}
                  >
                    Show all assets
                  </button>
                </div>
              ) : (
                <p role="status" className="p-6 text-sm text-text-secondary">
                  No assets match this filter.
                </p>
              )
            ) : (
              <svg
                viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                width={chartWidth}
                height={chartHeight}
                role="group"
                aria-label={`${sizeSummary} bubbles coloured by ${timeframeLabels[timeframe]} price change`}
                className="block h-auto w-full"
              >
                {nodes.map((node) => {
                  const active = node.asset.id === selectedId;
                  const symbolFontSize = Math.min(16, Math.max(9, node.r * 0.28));
                  const changeFontSize = Math.min(12, Math.max(8, node.r * 0.2));
                  const showSymbol = node.r >= 16;
                  const showChange = node.r >= 28;
                  return (
                    <g
                      key={node.asset.id}
                      transform={`translate(${node.x.toFixed(2)},${node.y.toFixed(2)})`}
                      role="button"
                      tabIndex={0}
                      aria-pressed={active}
                      aria-label={`${node.asset.name}: ${formatPercent(node.change)} ${timeframeLabels[timeframe]} change`}
                      onClick={() => setSelectedId(node.asset.id)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          setSelectedId(node.asset.id);
                        }
                      }}
                      className="cursor-pointer outline-none"
                    >
                      <circle
                        r={node.r}
                        fill={bubbleFill(node.change)}
                        stroke={active ? "#E8EEF9" : "rgba(148,163,184,0.25)"}
                        strokeWidth={active ? 3 : 1}
                      />
                      {showSymbol ? (
                        <text
                          textAnchor="middle"
                          y={showChange ? -1 : 4}
                          aria-hidden="true"
                          className="pointer-events-none fill-text font-medium"
                          style={{ fontSize: symbolFontSize }}
                        >
                          {node.asset.symbol}
                        </text>
                      ) : null}
                      {showChange ? (
                        <text
                          textAnchor="middle"
                          y={13}
                          aria-hidden="true"
                          className="pointer-events-none fill-text"
                          style={{ fontSize: changeFontSize }}
                        >
                          {formatPercent(node.change)}
                        </text>
                      ) : null}
                    </g>
                  );
                })}
              </svg>
            )}
          </div>
        </div>
      </div>

      <AssetPanel
        asset={selected}
        timeframe={timeframe}
        change={selectedChange}
        isWatched={selected ? watchlistIds.includes(selected.id) : false}
        onToggleWatchlist={toggleWatched}
      />
    </div>
  );
}