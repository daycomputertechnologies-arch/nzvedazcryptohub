import type { Metadata } from "next";
import { BubbleChart } from "@/components/bubbles/BubbleChart";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { formatUpdatedAt, formatCompactUsd } from "@/lib/format";
import { getMarketSnapshot } from "@/lib/market/coingecko";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "NZV Crypto Bubbles",
  description:
    "An interactive NZVEDAZ visualisation of the top cryptocurrencies: bubble size by market cap, 24h volume or price change. Colour shows price change.",
};

export default async function BubblesPage() {
  const snapshot = await getMarketSnapshot();

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <SectionHeading
          eyebrow="Intelligence"
          title="NZV Crypto Bubbles"
          description="Each bubble is an asset: size shows market capitalisation, colour shows price change for the selected timeframe. Select a bubble for details."
        />
        <ButtonLink href="/intelligence" variant="secondary">
          Back to Intelligence
        </ButtonLink>
      </div>

      <div className="mt-10">
        <BubbleChart assets={snapshot?.topAssets ?? []} />
      </div>

      {snapshot ? (
        <>
          <p className="mt-6 text-xs text-text-muted">
            Data by CoinGecko · Updated {formatUpdatedAt(new Date(snapshot.fetchedAt))}. Sector
            filters use a curated mapping, so some assets appear only under Top 100.
          </p>
          <p className="mt-2 text-text-muted">
            Total market cap: {formatCompactUsd(snapshot?.topAssets.reduce((sum, a) => sum + a.marketCap, 0))}
          </p>
        </>
      ) : null}
    </div>
  );
}