import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Sparkline } from "@/components/market/Sparkline";
import { ButtonLink } from "@/components/ui/ButtonLink";
import {
  formatCompactUsd,
  formatPercent,
  formatPrice,
  formatUpdatedAt,
} from "@/lib/format";
import { getMarketSnapshot } from "@/lib/market/coingecko";
import { cn } from "@/lib/utils";

export const revalidate = 60;

type PageProps = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const name = id
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
  return {
    title: `${name} Price & Market Data`,
    description: `Live price, market capitalisation, volume and 24 hour change for ${name}.`,
  };
}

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

export default async function AssetPage({ params }: PageProps) {
  const { id } = await params;
  const snapshot = await getMarketSnapshot();

  if (snapshot === null) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <h1 className="text-3xl font-bold tracking-tight text-text sm:text-4xl">Market data</h1>
        <div className="mt-8 rounded-3xl border border-border bg-surface/70 p-6 sm:p-8">
          <p role="status" className="text-base font-medium text-text">
            Live market data is temporarily unavailable.
          </p>
          <p className="mt-2 text-sm text-text-secondary">
            Please retry shortly. Market data refreshes every minute.
          </p>
          <ButtonLink href="/markets" variant="secondary" className="mt-6">
            Back to Markets
          </ButtonLink>
        </div>
      </div>
    );
  }

  const asset = snapshot.topAssets.find((item) => item.id === id);
  if (!asset) notFound();

  const spark = asset.sparkline7d;
  const weekChange =
    asset.change7d ??
    (spark && spark.length >= 2 && spark[0] !== 0
      ? ((spark[spark.length - 1] - spark[0]) / spark[0]) * 100
      : null);

  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <nav aria-label="Breadcrumb" className="text-sm text-text-muted">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/markets" className="rounded-md transition hover:text-text">
              Markets
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-text-secondary">
            {asset.name}
          </li>
        </ol>
      </nav>

      <header className="mt-6 flex flex-wrap items-center gap-4">
        {asset.image ? (
          <img
            src={asset.image}
            alt=""
            width={56}
            height={56}
            className="h-14 w-14 rounded-full object-cover"
          />
        ) : null}
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-text sm:text-4xl">
            {asset.name}
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            {asset.symbol} · Rank #{asset.rank}
          </p>
        </div>
      </header>

      <div className="mt-8 flex flex-wrap items-baseline gap-4">
        <p className="text-4xl font-bold tabular-nums text-text">{formatPrice(asset.price)}</p>
        <p
          className={cn(
            "text-lg font-semibold tabular-nums",
            asset.change24h === null
              ? "text-text-muted"
              : asset.change24h >= 0
                ? "text-positive"
                : "text-negative",
          )}
        >
          {asset.change24h === null ? (
            "24h change unavailable"
          ) : (
            <>
              <span aria-hidden="true">{asset.change24h >= 0 ? "▲" : "▼"} </span>
              {formatPercent(asset.change24h)} <span className="text-sm font-normal text-text-muted">24h</span>
            </>
          )}
        </p>
      </div>

      <dl className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Market Cap" value={formatCompactUsd(asset.marketCap)} />
        <Stat label="24h Volume" value={formatCompactUsd(asset.volume24h)} />
        <Stat
          label="24h Change"
          value={formatPercent(asset.change24h)}
          tone={
            asset.change24h === null ? undefined : asset.change24h >= 0 ? "positive" : "negative"
          }
        />
        <Stat
          label="7 Day Change"
          value={formatPercent(weekChange)}
          tone={weekChange === null ? undefined : weekChange >= 0 ? "positive" : "negative"}
        />
      </dl>

      {spark && spark.length >= 2 ? (
        <section aria-labelledby="trend-heading" className="mt-10">
          <h2 id="trend-heading" className="text-sm font-semibold uppercase tracking-[0.18em] text-text-muted">
            7 day price trend
          </h2>
          <div className="mt-4 rounded-2xl border border-border bg-surface/70 p-6">
            <Sparkline
              values={spark}
              width={640}
              height={140}
              label={`${asset.name} 7 day price trend`}
              className="h-32 w-full"
            />
          </div>
        </section>
      ) : null}

      <div className="mt-10 flex flex-wrap gap-3">
        <ButtonLink href="/markets" variant="secondary">
          Back to Markets
        </ButtonLink>
        <ButtonLink
          href={`https://www.coingecko.com/en/coins/${asset.id}`}
          external
          variant="ghost"
        >
          View on CoinGecko
        </ButtonLink>
      </div>

      <p className="mt-8 text-xs text-text-muted">
        Data by CoinGecko · Updated {formatUpdatedAt(new Date(snapshot.fetchedAt))}
      </p>
    </div>
  );
}
