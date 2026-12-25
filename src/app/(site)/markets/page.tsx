import type { Metadata } from "next";
import { MarketTable } from "@/components/market/MarketTable";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { formatCompactUsd, formatPercent, formatUpdatedAt } from "@/lib/format";
import { getMarketSnapshot } from "@/lib/market/coingecko";
import { cn } from "@/lib/utils";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Markets",
  description:
    "Live cryptocurrency prices, market capitalisation, 24 hour changes and trading volume for the top assets.",
};

function Stat({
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

export default async function MarketsPage() {
  const snapshot = await getMarketSnapshot();

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <SectionHeading
          eyebrow="Intelligence"
          title="Crypto Markets"
          description="Live prices, market capitalisation and 24 hour movement for the top 100 assets."
        />
        <ButtonLink href="/intelligence" variant="secondary">
          Back to Intelligence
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
        <div className="mt-10 flex flex-col gap-8">
          {snapshot.global ? (
            <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <Stat
                label="Total Market Cap"
                value={formatCompactUsd(snapshot.global.totalMarketCapUsd)}
              />
              <Stat
                label="24h Volume"
                value={formatCompactUsd(snapshot.global.totalVolume24hUsd)}
              />
              <Stat
                label="BTC Dominance"
                value={`${snapshot.global.btcDominancePct.toFixed(1)}%`}
              />
              <Stat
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

          <MarketTable assets={snapshot.topAssets} />

          <p className="text-xs text-text-muted">
            Data by CoinGecko · Updated {formatUpdatedAt(new Date(snapshot.fetchedAt))}
          </p>
        </div>
      )}
    </div>
  );
}
