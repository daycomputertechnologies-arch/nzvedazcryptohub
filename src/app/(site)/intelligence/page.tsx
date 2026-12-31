import type { Metadata } from "next";
import { CalendarDays, CircleDollarSign, Newspaper } from "lucide-react";
import { MarketOverview } from "@/components/market/MarketOverview";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getMarketSnapshot } from "@/lib/market/coingecko";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Intelligence",
  description:
    "Live cryptocurrency markets, aggregated crypto news, the economic calendar and the NZVEDAZ Crypto Bubbles view.",
};

const experiences = [
  {
    icon: Newspaper,
    title: "Crypto News",
    description:
      "Headlines from reputable publishers with source attribution and links to the original reporting.",
    href: "/news",
    cta: "Open News Centre",
  },
  {
    icon: CalendarDays,
    title: "Economic Calendar",
    description:
      "Global macro events that move markets, powered by the TradingView economic calendar.",
    href: "/calendar",
    cta: "View Calendar",
  },
  {
    icon: CircleDollarSign,
    title: "Crypto Bubbles",
    description:
      "An interactive market-cap visualisation of the top cryptocurrencies across several timeframes.",
    href: "/bubbles",
    cta: "Open Crypto Bubbles",
  },
] as const;

export default async function IntelligencePage() {
  const snapshot = await getMarketSnapshot();

  return (
    <>
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 sm:pt-20 lg:px-8">
        <SectionHeading
          eyebrow="Intelligence"
          title="Follow the Market With Clear Eyes"
          description="Live market data, crypto news, the economic calendar and a visual market map, all in one place."
        />
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href="/markets">Explore Markets</ButtonLink>
          <ButtonLink href="/news" variant="secondary">
            Read the News
          </ButtonLink>
        </div>
      </section>

      <MarketOverview snapshot={snapshot} />

      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 sm:pb-20 lg:px-8">
        <SectionHeading
          eyebrow="More intelligence"
          title="Three Ways to Stay Informed"
          description="Each experience is also available on its own page from the main navigation."
        />
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {experiences.map(({ icon: Icon, title, description, href, cta }) => (
            <article
              key={href}
              className="flex flex-col rounded-2xl border border-border bg-surface/70 p-6 transition hover:border-brand-blue/50 hover:bg-surface motion-safe:hover:-translate-y-0.5"
            >
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand-gradient text-white">
                <Icon aria-hidden="true" className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-lg font-semibold text-text">{title}</h3>
              <p className="mt-2 flex-1 text-sm text-text-secondary">{description}</p>
              <ButtonLink href={href} variant="ghost" size="sm" className="mt-4 self-start">
                {cta}
              </ButtonLink>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
