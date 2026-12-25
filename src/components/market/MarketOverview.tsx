import Link from "next/link";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { formatCompactUsd, formatPercent, formatPrice, formatUpdatedAt } from "@/lib/format";
import type { MarketAsset, MarketSnapshot } from "@/lib/market/types";
import { cn } from "@/lib/utils";

const focusRingClasses =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2 focus-visible:ring-offset-bg";

function GlobalStat({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: "positive" | "negative";
}) {
  return (
    <div className="rounded-2xl border border-border bg-surface/70 p-5">
      <dt className="text-xs font-medium uppercase tracking-[0.18em] text-text-muted">{label}</dt>
      <dd
        className={cn(
          "mt-2 text-2xl font-semibold tabular-nums",
          tone === "positive" && "text-positive",
          tone === "negative" && "text-negative",
          tone === undefined && "text-text",
        )}
      >
        {value}
      </dd>
    </div>
  );
}

function MoverList({ title, assets }: { title: string; assets: MarketAsset[] }) {
  return (
    <div className="rounded-2xl border border-border bg-surface/70 p-5">
      <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-text-muted">{title}</h3>
      {assets.length === 0 ? (
        <p className="mt-4 text-sm text-text-secondary">No mover data available.</p>
      ) : (
        <ul className="mt-3 divide-y divide-border">
          {assets.map((asset) => (
            <li key={asset.id}>
              <Link
                href={`/markets/${asset.id}`}
                className={cn(
                  "flex min-h-11 items-center justify-between gap-3 rounded-md py-2 text-sm transition hover:text-text",
                  focusRingClasses,
                )}
              >
                <span className="font-semibold text-text">{asset.symbol}</span>
                <span className="ml-auto tabular-nums text-text-secondary">{formatPrice(asset.price)}</span>
                <span
                  className={cn(
                    "min-w-16 text-right tabular-nums",
                    asset.change24h === null
                      ? "text-text-muted"
                      : asset.change24h >= 0
                        ? "text-positive"
                        : "text-negative",
                  )}
                >
                  {formatPercent(asset.change24h)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function MarketOverview({ snapshot }: { snapshot: MarketSnapshot | null }) {
  return (
    <section
      id="intelligence"
      className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
    >
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <SectionHeading
          eyebrow="03 — Intelligence"
          title="The Market at a Glance"
          description="Live market capitalisation, volume and top movers from across the cryptocurrency market."
        />
        <ButtonLink href="/markets" variant="secondary">
          Explore Markets
        </ButtonLink>
      </div>

      {snapshot === null ? (
        <div className="mt-10 rounded-3xl border border-border bg-surface/70 p-6 sm:p-8">
          <p role="status" className="text-base font-medium text-text">
            Live market data is temporarily unavailable.
          </p>
          <p className="mt-2 text-sm text-text-secondary">
            Please retry shortly. Market data refreshes every minute.
          </p>
        </div>
      ) : (
        <div className="mt-10 flex flex-col gap-6">
          {snapshot.global ? (
            <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <GlobalStat
                label="Total Market Cap"
                value={formatCompactUsd(snapshot.global.totalMarketCapUsd)}
              />
              <GlobalStat
                label="24h Volume"
                value={formatCompactUsd(snapshot.global.totalVolume24hUsd)}
              />
              <GlobalStat
                label="BTC Dominance"
                value={`${snapshot.global.btcDominancePct.toFixed(1)}%`}
              />
              <GlobalStat
                label="Market Cap 24h"
                value={formatPercent(snapshot.global.marketCapChange24hPct)}
                tone={snapshot.global.marketCapChange24hPct >= 0 ? "positive" : "negative"}
              />
            </dl>
          ) : (
            <p
              role="status"
              className="rounded-2xl border border-border bg-surface/70 p-5 text-sm text-text-secondary"
            >
              Global market statistics are temporarily unavailable.
            </p>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            <MoverList title="Top gainers" assets={snapshot.topGainers} />
            <MoverList title="Top losers" assets={snapshot.topLosers} />
          </div>

          <p className="text-xs text-text-muted">
            Data by CoinGecko · Updated {formatUpdatedAt(new Date(snapshot.fetchedAt))}
          </p>
        </div>
      )}
    </section>
  );
}
