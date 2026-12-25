import Link from "next/link";
import { formatPercent, formatPrice, formatUpdatedAt } from "@/lib/format";
import type { MarketAsset } from "@/lib/market/types";
import { cn } from "@/lib/utils";

const REGION_LABEL = "Live top 10 cryptocurrencies by market capitalisation";

const focusRingClasses =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-inset";

type TickerProps = {
  assets: MarketAsset[];
  updatedAt?: string;
};

function Change({ value }: { value: number | null }) {
  if (value === null) {
    return <span className="tabular-nums text-text-muted">—</span>;
  }
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 tabular-nums",
        value >= 0 ? "text-positive" : "text-negative",
      )}
    >
      <span aria-hidden="true">{value >= 0 ? "▲" : "▼"}</span>
      <span>{formatPercent(value)}</span>
    </span>
  );
}

function TickerItem({ asset }: { asset: MarketAsset }) {
  return (
    <li className="flex items-center">
      <Link
        href={`/markets/${asset.id}`}
        aria-label={`${asset.name}: ${formatPrice(asset.price)}, 24 hour change ${formatPercent(asset.change24h)}`}
        className={cn(
          "inline-flex min-h-11 items-center gap-2.5 rounded-md px-3 text-sm text-text-secondary transition hover:text-text",
          focusRingClasses,
        )}
      >
        {asset.image ? (
          <img
            src={asset.image}
            alt=""
            width={22}
            height={22}
            loading="lazy"
            className="h-[22px] w-[22px] shrink-0 rounded-full object-cover"
          />
        ) : null}
        <span className="font-semibold text-text">{asset.symbol}</span>
        <span className="tabular-nums">{formatPrice(asset.price)}</span>
        <Change value={asset.change24h} />
      </Link>
    </li>
  );
}

function TickerList({ assets, hidden = false }: { assets: MarketAsset[]; hidden?: boolean }) {
  return (
    <ul aria-hidden={hidden ? "true" : undefined} className="flex shrink-0 items-center">
      {assets.map((asset) => (
        <TickerItem key={asset.id} asset={asset} />
      ))}
    </ul>
  );
}

export function Ticker({ assets, updatedAt }: TickerProps) {
  if (assets.length === 0) {
    return (
      <section aria-label={REGION_LABEL} className="border-y border-border bg-surface/40">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 px-4 py-2 sm:px-6 lg:px-8">
          <p role="status" className="text-sm text-text-secondary">
            Live market data is temporarily unavailable.
          </p>
          <Link
            href="/markets"
            className={cn(
              "inline-flex min-h-11 items-center rounded-md text-sm font-medium text-brand-blue transition hover:underline",
              focusRingClasses,
            )}
          >
            Explore markets
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label={REGION_LABEL}
      className="group border-y border-border bg-surface/40"
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 pt-2 sm:px-6 lg:px-8">
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-text-muted">
          Live crypto market · Top 10 by market cap
        </p>
        {updatedAt ? (
          <p className="text-xs text-text-muted">
            Data by CoinGecko · Updated {formatUpdatedAt(new Date(updatedAt))}
          </p>
        ) : null}
      </div>

      <div
        data-testid="ticker-viewport"
        className="overflow-hidden motion-reduce:overflow-x-auto"
      >
        <div
          data-testid="ticker-track"
          className="flex w-max motion-safe:animate-marquee group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused] motion-reduce:animate-none"
        >
          <TickerList assets={assets} />
          <TickerList assets={assets} hidden />
        </div>
      </div>
    </section>
  );
}
