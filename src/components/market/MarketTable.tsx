"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import { formatCompactUsd, formatPercent, formatPrice } from "@/lib/format";
import type { MarketAsset } from "@/lib/market/types";
import { cn } from "@/lib/utils";

type SortKey = "rank" | "price" | "change24h" | "marketCap" | "volume24h";
type SortDirection = "asc" | "desc";

const columns: Array<{ key: SortKey; label: string; numeric?: boolean }> = [
  { key: "rank", label: "Rank" },
  { key: "price", label: "Price", numeric: true },
  { key: "change24h", label: "24h", numeric: true },
  { key: "marketCap", label: "Market cap", numeric: true },
  { key: "volume24h", label: "Volume (24h)", numeric: true },
];

const focusRingClasses =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2 focus-visible:ring-offset-bg";

function sortValue(asset: MarketAsset, key: SortKey): number {
  switch (key) {
    case "rank":
      return asset.rank;
    case "price":
      return asset.price;
    case "change24h":
      return asset.change24h ?? 0;
    case "marketCap":
      return asset.marketCap;
    case "volume24h":
      return asset.volume24h;
  }
}

function compare(
  a: MarketAsset,
  b: MarketAsset,
  key: SortKey,
  direction: SortDirection,
): number {
  if (key === "change24h") {
    if (a.change24h === null && b.change24h === null) return 0;
    if (a.change24h === null) return 1;
    if (b.change24h === null) return -1;
  }
  const result = sortValue(a, key) - sortValue(b, key);
  return direction === "asc" ? result : -result;
}

function Change({ value }: { value: number | null }) {
  if (value === null) {
    return <span className="tabular-nums text-text-muted">—</span>;
  }
  return (
    <span
      className={cn(
        "inline-flex items-center justify-end gap-1 tabular-nums",
        value >= 0 ? "text-positive" : "text-negative",
      )}
    >
      <span aria-hidden="true">{value >= 0 ? "▲" : "▼"}</span>
      <span>{formatPercent(value)}</span>
    </span>
  );
}

export function MarketTable({ assets }: { assets: MarketAsset[] }) {
  const [sort, setSort] = useState<{ key: SortKey; direction: SortDirection }>({
    key: "rank",
    direction: "asc",
  });

  const sorted = [...assets].sort((a, b) => compare(a, b, sort.key, sort.direction));

  function toggleSort(key: SortKey) {
    setSort((current) =>
      current.key === key
        ? { key, direction: current.direction === "asc" ? "desc" : "asc" }
        : { key, direction: key === "rank" ? "asc" : "desc" },
    );
  }

  if (assets.length === 0) {
    return (
      <div className="rounded-2xl border border-border bg-surface/70 p-6">
        <p role="status" className="text-sm text-text-secondary">
          Live market data is temporarily unavailable.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-border bg-surface/70">
      <table className="w-full min-w-[720px] border-collapse text-sm">
        <caption className="sr-only">
          Cryptocurrency prices, 24 hour change, market capitalisation and volume. Sortable by column.
        </caption>
        <thead>
          <tr className="border-b border-border text-left">
            {columns.map((column) => {
              const active = sort.key === column.key;
              const ariaSort = active
                ? sort.direction === "asc"
                  ? "ascending"
                  : "descending"
                : "none";
              return (
                <th
                  key={column.key}
                  scope="col"
                  aria-sort={ariaSort}
                  className={cn(
                    "px-4 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-text-muted",
                    column.numeric && "text-right",
                  )}
                >
                  <button
                    type="button"
                    onClick={() => toggleSort(column.key)}
                    className={cn(
                      "inline-flex min-h-11 items-center gap-1.5 rounded-md px-1 transition hover:text-text",
                      column.numeric && "justify-end",
                      focusRingClasses,
                    )}
                  >
                    {column.label}
                    {active ? (
                      sort.direction === "asc" ? (
                        <ArrowUp aria-hidden="true" className="h-3.5 w-3.5" />
                      ) : (
                        <ArrowDown aria-hidden="true" className="h-3.5 w-3.5" />
                      )
                    ) : null}
                  </button>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {sorted.map((asset) => (
            <tr key={asset.id} className="transition hover:bg-surface-2/60">
              <td className="px-4 py-3 tabular-nums text-text-muted">{asset.rank}</td>
              <td className="px-4 py-3">
                <Link
                  href={`/markets/${asset.id}`}
                  className={cn(
                    "flex min-h-11 items-center gap-2.5 rounded-md",
                    focusRingClasses,
                  )}
                >
                  {asset.image ? (
                    <img
                      src={asset.image}
                      alt=""
                      width={28}
                      height={28}
                      loading="lazy"
                      className="h-7 w-7 shrink-0 rounded-full object-cover"
                    />
                  ) : null}
                  <span className="flex flex-col">
                    <span className="font-semibold text-text">{asset.name}</span>
                    <span className="text-xs text-text-muted">{asset.symbol}</span>
                  </span>
                </Link>
              </td>
              <td className="px-4 py-3 text-right tabular-nums text-text">
                {formatPrice(asset.price)}
              </td>
              <td className="px-4 py-3 text-right">
                <Change value={asset.change24h} />
              </td>
              <td className="px-4 py-3 text-right tabular-nums text-text-secondary">
                {formatCompactUsd(asset.marketCap)}
              </td>
              <td className="px-4 py-3 text-right tabular-nums text-text-secondary">
                {formatCompactUsd(asset.volume24h)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
