import Link from "next/link";
import { MessageCircle, Star } from "lucide-react";
import {
  buildAssetAssistantPrompt,
  timeframeLabels,
  type BubbleTimeframe,
} from "@/lib/bubbles";
import { requestAssistantPrompt } from "@/lib/chat/events";
import {
  formatCompactUsd,
  formatPercent,
  formatPrice,
} from "@/lib/format";
import type { MarketAsset } from "@/lib/market/types";
import { cn } from "@/lib/utils";

const focusRingClasses =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2 focus-visible:ring-offset-bg";

export type AssetPanelProps = {
  asset: MarketAsset | null;
  timeframe: BubbleTimeframe;
  change: number | null;
  isWatched: boolean;
  onToggleWatchlist: (assetId: string) => void;
};

export function AssetPanel({
  asset,
  timeframe,
  change,
  isWatched,
  onToggleWatchlist,
}: AssetPanelProps) {
  return (
    <aside
      aria-label="Selected asset"
      className="rounded-2xl border border-border bg-surface/70 p-6"
    >
      {asset ? (
        <div>
          <div className="flex items-start justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3">
              {asset.image ? (
                <img
                  src={asset.image}
                  alt=""
                  width={44}
                  height={44}
                  loading="lazy"
                  className="h-11 w-11 shrink-0 rounded-full object-cover"
                />
              ) : (
                <span
                  aria-hidden="true"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-blue/15 text-xs font-semibold text-brand-blue"
                >
                  {asset.symbol.slice(0, 4)}
                </span>
              )}
              <div className="min-w-0">
                <p className="text-xs font-medium uppercase tracking-[0.18em] text-text-muted">
                  {asset.symbol} · Rank #{asset.rank}
                </p>
                <h2 className="mt-1 truncate text-xl font-semibold text-text">{asset.name}</h2>
              </div>
            </div>
          </div>

          <button
            type="button"
            aria-pressed={isWatched}
            onClick={() => onToggleWatchlist(asset.id)}
            className={cn(
              "mt-4 inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-medium transition",
              isWatched
                ? "border-brand-teal/60 bg-brand-teal/15 text-text"
                : "border-border bg-surface text-text-secondary hover:text-text",
              focusRingClasses,
            )}
          >
            <Star
              aria-hidden="true"
              className={cn("h-4 w-4", isWatched ? "fill-current" : undefined)}
            />
            {isWatched ? "Remove from watchlist" : "Add to watchlist"}
          </button>

          <p className="mt-4 text-3xl font-bold tabular-nums text-text">{formatPrice(asset.price)}</p>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-text-muted">{timeframeLabels[timeframe]} change</dt>
              <dd
                className={cn(
                  "tabular-nums",
                  change === null ? "text-text-muted" : change >= 0 ? "text-positive" : "text-negative",
                )}
              >
                {formatPercent(change)}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-text-muted">Market cap</dt>
              <dd className="tabular-nums text-text-secondary">{formatCompactUsd(asset.marketCap)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-text-muted">24h volume</dt>
              <dd className="tabular-nums text-text-secondary">{formatCompactUsd(asset.volume24h)}</dd>
            </div>
          </dl>

          <Link
            href={`/markets/${asset.id}`}
            className={cn("rounded-md font-medium text-brand-blue transition hover:underline", focusRingClasses)}
          >
            Open market page
          </Link>

          <div className="mt-6 border-t border-border pt-5">
            <button
              type="button"
              onClick={() =>
                requestAssistantPrompt(buildAssetAssistantPrompt(asset, timeframe, change))
              }
              className={cn(
                "inline-flex min-h-11 items-center gap-2 rounded-xl border border-border bg-surface px-4 text-sm font-medium text-text transition hover:bg-surface-2",
                focusRingClasses,
              )}
            >
              <MessageCircle aria-hidden="true" className="h-4 w-4" />
              Ask NZVEDAZ Assistant
            </button>
            <p className="mt-2 text-xs text-text-muted">
              Opens a pre-filled educational question. Not financial advice.
            </p>
          </div>
        </div>
      ) : (
        <p className="text-sm text-text-secondary">
          Select a bubble to see price, market cap, watchlist and links for that asset.
        </p>
      )}
    </aside>
  );
}
